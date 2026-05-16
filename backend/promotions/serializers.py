from rest_framework import serializers

from .models import Promocode


class PromocodeSerializer(serializers.ModelSerializer):
    is_valid_now = serializers.BooleanField(read_only=True)

    class Meta:
        model = Promocode
        fields = [
            "id",
            "code",
            "discount_type",
            "discount_value",
            "starts_at",
            "expires_at",
            "is_active",
            "is_valid_now",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "is_valid_now", "created_at", "updated_at"]
