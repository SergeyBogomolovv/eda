from rest_framework import serializers

from .models import MenuItem, Restaurant


class MenuItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = MenuItem
        fields = [
            "id",
            "restaurant",
            "name",
            "description",
            "price",
            "image_url",
            "category",
            "weight",
            "is_available",
            "is_popular",
            "discount_percent",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class RestaurantListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Restaurant
        fields = [
            "id",
            "name",
            "description",
            "address",
            "category",
            "image_url",
            "delivery_time_min",
            "delivery_time_max",
            "rating",
            "status",
            "is_visible",
        ]


class RestaurantDetailSerializer(RestaurantListSerializer):
    menu_items = MenuItemSerializer(many=True, read_only=True)

    class Meta(RestaurantListSerializer.Meta):
        fields = RestaurantListSerializer.Meta.fields + ["menu_items", "created_at", "updated_at"]
        read_only_fields = ["id", "created_at", "updated_at"]
