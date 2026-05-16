from django.contrib import admin

from .models import Promocode


@admin.register(Promocode)
class PromocodeAdmin(admin.ModelAdmin):
    list_display = ["code", "discount_type", "discount_value", "starts_at", "expires_at", "is_active", "is_valid_now"]
    list_filter = ["discount_type", "is_active", "starts_at", "expires_at"]
    search_fields = ["code"]
    readonly_fields = ["created_at", "updated_at", "is_valid_now"]

# Register your models here.
