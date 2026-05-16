from rest_framework import serializers

from restaurants.serializers import MenuItemSerializer, RestaurantListSerializer

from .models import Cart, CartItem, Courier, Order, OrderItem, OrderStatusHistory
from .services import cart_summary


class CourierSerializer(serializers.ModelSerializer):
    class Meta:
        model = Courier
        fields = ["id", "name", "phone", "transport_type", "status", "rating", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]


class CartItemSerializer(serializers.ModelSerializer):
    menu_item = MenuItemSerializer(read_only=True)

    class Meta:
        model = CartItem
        fields = ["id", "menu_item", "quantity", "price", "total_price"]
        read_only_fields = ["id", "price", "total_price"]


class CartSerializer(serializers.ModelSerializer):
    restaurant = RestaurantListSerializer(read_only=True)
    items = CartItemSerializer(many=True, read_only=True)
    items_total = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = Cart
        fields = ["id", "restaurant", "items", "items_total", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]


class CartAddItemSerializer(serializers.Serializer):
    menu_item_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1, default=1)


class CartUpdateItemSerializer(serializers.Serializer):
    quantity = serializers.IntegerField()


class CartSummarySerializer(serializers.Serializer):
    promocode = serializers.CharField(required=False, allow_blank=True)
    receive_type = serializers.ChoiceField(choices=Order.ReceiveType.choices, default=Order.ReceiveType.DELIVERY)

    def to_representation(self, instance):
        return {
            "items_total": instance["items_total"],
            "delivery_price": instance["delivery_price"],
            "discount_amount": instance["discount_amount"],
            "total_price": instance["total_price"],
            "promocode": instance["promocode"].code if instance["promocode"] else "",
        }

    def create_summary(self, cart):
        return cart_summary(
            cart,
            self.validated_data.get("promocode"),
            self.validated_data.get("receive_type", Order.ReceiveType.DELIVERY),
        )


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ["id", "menu_item", "item_name", "item_price", "quantity", "total_price"]
        read_only_fields = ["id", "item_name", "item_price", "total_price"]


class OrderStatusHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderStatusHistory
        fields = ["id", "status", "changed_by", "comment", "created_at"]
        read_only_fields = ["id", "created_at"]


class OrderSerializer(serializers.ModelSerializer):
    restaurant = RestaurantListSerializer(read_only=True)
    courier = CourierSerializer(read_only=True)
    items = OrderItemSerializer(many=True, read_only=True)
    status_history = OrderStatusHistorySerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "order_number",
            "restaurant",
            "courier",
            "delivery_address",
            "contact_phone",
            "comment",
            "receive_type",
            "payment_method",
            "payment_status",
            "status",
            "items_total",
            "delivery_price",
            "discount_amount",
            "total_price",
            "estimated_delivery_minutes",
            "estimated_delivery_time",
            "created_at",
            "updated_at",
            "completed_at",
            "cancelled_at",
            "items",
            "status_history",
        ]
        read_only_fields = fields


class CreateOrderSerializer(serializers.Serializer):
    delivery_address = serializers.CharField(required=False, allow_blank=True)
    contact_phone = serializers.CharField(required=False, allow_blank=True)
    comment = serializers.CharField(required=False, allow_blank=True)
    receive_type = serializers.ChoiceField(choices=Order.ReceiveType.choices, default=Order.ReceiveType.DELIVERY)
    promocode = serializers.CharField(required=False, allow_blank=True)
    estimated_delivery_minutes = serializers.IntegerField(min_value=20, max_value=60, required=False)


class ChangeStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=Order.Status.choices)
    comment = serializers.CharField(required=False, allow_blank=True)


class AssignCourierSerializer(serializers.Serializer):
    courier_id = serializers.IntegerField()
