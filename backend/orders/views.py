from django.contrib.auth import get_user_model
from django.db.models import Count, Sum
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminRole
from restaurants.models import Restaurant

from .models import CartItem, Courier, Order, OrderStatusHistory
from .serializers import (
    AssignCourierSerializer,
    CartAddItemSerializer,
    CartSerializer,
    CartSummarySerializer,
    CartUpdateItemSerializer,
    ChangeStatusSerializer,
    CourierSerializer,
    CreateOrderSerializer,
    OrderSerializer,
)
from .services import (
    add_item_to_cart,
    assign_courier_to_waiting_order,
    change_order_status,
    create_order_from_cart,
    get_user_cart,
    simulate_next_status,
    update_cart_item,
)


class CartViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    def list(self, request):
        return Response(CartSerializer(get_user_cart(request.user)).data)

    @action(detail=False, methods=["post"], url_path="items")
    def add_item(self, request):
        serializer = CartAddItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        cart = add_item_to_cart(request.user, **serializer.validated_data)
        return Response(CartSerializer(cart).data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=["patch", "delete"], url_path=r"items/(?P<item_id>\d+)")
    def item_detail(self, request, item_id=None):
        if request.method == "PATCH":
            serializer = CartUpdateItemSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            cart = update_cart_item(request.user, item_id, serializer.validated_data["quantity"])
            return Response(CartSerializer(cart).data)

        cart = get_user_cart(request.user)
        CartItem.objects.filter(cart=cart, pk=item_id).delete()
        if not cart.items.exists():
            cart.restaurant = None
            cart.save(update_fields=["restaurant", "updated_at"])
        return Response(CartSerializer(cart).data)

    @action(detail=False, methods=["post"], url_path="clear")
    def clear(self, request):
        cart = get_user_cart(request.user)
        cart.items.all().delete()
        cart.restaurant = None
        cart.save(update_fields=["restaurant", "updated_at"])
        return Response(CartSerializer(cart).data)

    @action(detail=False, methods=["post"], url_path="summary")
    def summary(self, request):
        serializer = CartSummarySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        summary = serializer.create_summary(get_user_cart(request.user))
        return Response(CartSummarySerializer(summary).data)


class UserOrderViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = OrderSerializer
    http_method_names = ["get", "post", "head", "options"]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).select_related("restaurant", "courier").prefetch_related(
            "items",
            "status_history",
        )

    def create(self, request):
        serializer = CreateOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = create_order_from_cart(request.user, serializer.validated_data)
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        order = self.get_object()
        if order.status not in {Order.Status.CREATED, Order.Status.ACCEPTED}:
            return Response({"detail": "Заказ уже нельзя отменить."}, status=status.HTTP_400_BAD_REQUEST)
        order = change_order_status(order, Order.Status.CANCELLED, OrderStatusHistory.Actor.USER, "Отмена пользователем")
        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=["post"], url_path="simulate-step")
    def simulate_step(self, request, pk=None):
        order = simulate_next_status(self.get_object())
        return Response(OrderSerializer(order).data)


class AdminCourierViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminRole]
    queryset = Courier.objects.all().order_by("name")
    serializer_class = CourierSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        status_param = self.request.query_params.get("status")
        if status_param:
            queryset = queryset.filter(status=status_param)
        return queryset


class AdminOrderViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsAdminRole]
    serializer_class = OrderSerializer
    queryset = Order.objects.select_related("user", "restaurant", "courier").prefetch_related("items", "status_history")

    @action(detail=True, methods=["post"], url_path="change-status")
    def change_status(self, request, pk=None):
        serializer = ChangeStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = change_order_status(
            self.get_object(),
            serializer.validated_data["status"],
            OrderStatusHistory.Actor.ADMIN,
            serializer.validated_data.get("comment", ""),
        )
        return Response(OrderSerializer(order).data)

    @action(detail=True, methods=["post"], url_path="assign-courier")
    def assign_courier(self, request, pk=None):
        serializer = AssignCourierSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = self.get_object()
        courier = get_object_or_404(Courier, pk=serializer.validated_data["courier_id"])
        if courier.status != Courier.Status.FREE:
            return Response({"detail": "Курьер недоступен."}, status=status.HTTP_400_BAD_REQUEST)
        previous_courier = order.courier
        order.courier = courier
        order.save(update_fields=["courier", "updated_at"])
        if previous_courier and previous_courier.id != courier.id and previous_courier.status == Courier.Status.BUSY:
            previous_courier.status = Courier.Status.FREE
            previous_courier.save(update_fields=["status", "updated_at"])
            assign_courier_to_waiting_order(previous_courier)
        courier.status = Courier.Status.BUSY
        courier.save(update_fields=["status", "updated_at"])
        return Response(OrderSerializer(order).data)


class AdminDashboardView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        today = timezone.localdate()
        orders = Order.objects.all()
        User = get_user_model()
        return Response(
            {
                "users_count": User.objects.count(),
                "restaurants_count": Restaurant.objects.count(),
                "active_orders_count": orders.exclude(status__in=[Order.Status.DELIVERED, Order.Status.CANCELLED]).count(),
                "completed_orders_count": orders.filter(status=Order.Status.DELIVERED).count(),
                "couriers_count": Courier.objects.count(),
                "today_revenue": orders.filter(created_at__date=today).aggregate(total=Sum("total_price"))["total"] or 0,
                "orders_by_status": orders.values("status").annotate(count=Count("id")).order_by("status"),
            },
        )
