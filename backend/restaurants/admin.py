from django.contrib import admin

from .models import MenuItem, Restaurant


class MenuItemInline(admin.TabularInline):
    model = MenuItem
    extra = 0
    fields = ["name", "category", "price", "is_available", "is_popular", "discount_percent"]
    show_change_link = True


@admin.register(Restaurant)
class RestaurantAdmin(admin.ModelAdmin):
    list_display = [
        "name",
        "category",
        "address",
        "status",
        "is_visible",
        "delivery_range",
        "rating",
        "created_at",
    ]
    list_filter = ["category", "status", "is_visible", "created_at"]
    search_fields = ["name", "address", "description"]
    readonly_fields = ["created_at", "updated_at"]
    inlines = [MenuItemInline]

    @admin.display(description="время доставки")
    def delivery_range(self, obj):
        return f"{obj.delivery_time_min}-{obj.delivery_time_max} мин"


@admin.register(MenuItem)
class MenuItemAdmin(admin.ModelAdmin):
    list_display = [
        "name",
        "restaurant",
        "category",
        "price",
        "is_available",
        "is_popular",
        "discount_percent",
    ]
    list_filter = ["category", "is_available", "is_popular", "restaurant"]
    search_fields = ["name", "description", "restaurant__name"]
    readonly_fields = ["created_at", "updated_at"]
    autocomplete_fields = ["restaurant"]

# Register your models here.
