from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from accounts.permissions import IsAdminRole

from .models import MenuItem, Restaurant
from .serializers import MenuItemSerializer, RestaurantDetailSerializer, RestaurantListSerializer


class RestaurantViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = Restaurant.objects.filter(is_visible=True).exclude(status=Restaurant.Status.HIDDEN)
        category = self.request.query_params.get("category")
        search = self.request.query_params.get("search")
        if category:
            queryset = queryset.filter(category=category)
        if search:
            queryset = queryset.filter(name__icontains=search)
        return queryset.order_by("name")

    def get_serializer_class(self):
        if self.action == "retrieve":
            return RestaurantDetailSerializer
        return RestaurantListSerializer

    @action(detail=True, methods=["get"])
    def menu(self, request, pk=None):
        restaurant = self.get_object()
        queryset = restaurant.menu_items.filter(is_available=True)
        category = request.query_params.get("category")
        if category:
            queryset = queryset.filter(category=category)
        return Response(MenuItemSerializer(queryset, many=True).data)


class MenuItemViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    serializer_class = MenuItemSerializer

    def get_queryset(self):
        queryset = MenuItem.objects.filter(is_available=True, restaurant__is_visible=True).exclude(
            restaurant__status=Restaurant.Status.HIDDEN,
        )
        restaurant = self.request.query_params.get("restaurant")
        category = self.request.query_params.get("category")
        popular = self.request.query_params.get("popular")
        discounted = self.request.query_params.get("discounted")
        if restaurant:
            queryset = queryset.filter(restaurant_id=restaurant)
        if category:
            queryset = queryset.filter(category=category)
        if popular == "true":
            queryset = queryset.filter(is_popular=True)
        if discounted == "true":
            queryset = queryset.filter(discount_percent__gt=0)
        return queryset.order_by("restaurant", "category", "name")


class AdminRestaurantViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminRole]
    queryset = Restaurant.objects.all().order_by("name")
    serializer_class = RestaurantDetailSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        category = self.request.query_params.get("category")
        status = self.request.query_params.get("status")
        search = self.request.query_params.get("search")
        if category:
            queryset = queryset.filter(category=category)
        if status:
            queryset = queryset.filter(status=status)
        if search:
            queryset = queryset.filter(name__icontains=search)
        return queryset


class AdminMenuItemViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminRole]
    queryset = MenuItem.objects.select_related("restaurant").all().order_by("restaurant", "category", "name")
    serializer_class = MenuItemSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        restaurant = self.request.query_params.get("restaurant")
        category = self.request.query_params.get("category")
        available = self.request.query_params.get("available")
        search = self.request.query_params.get("search")
        if restaurant:
            queryset = queryset.filter(restaurant_id=restaurant)
        if category:
            queryset = queryset.filter(category=category)
        if available in {"true", "false"}:
            queryset = queryset.filter(is_available=available == "true")
        if search:
            queryset = queryset.filter(name__icontains=search)
        return queryset
