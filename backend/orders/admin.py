from django.contrib import admin

from .models import Cart, CartItem, Courier, Order, OrderItem, OrderStatusHistory


class CartItemInline(admin.TabularInline):
    model = CartItem
    extra = 0
    fields = ["menu_item", "quantity", "price", "total_price"]
    readonly_fields = ["total_price"]
    autocomplete_fields = ["menu_item"]


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ["user", "restaurant", "items_total", "updated_at"]
    list_filter = ["restaurant", "created_at", "updated_at"]
    search_fields = ["user__email", "user__full_name", "restaurant__name"]
    readonly_fields = ["created_at", "updated_at", "items_total"]
    autocomplete_fields = ["user", "restaurant"]
    inlines = [CartItemInline]


@admin.register(CartItem)
class CartItemAdmin(admin.ModelAdmin):
    list_display = ["cart", "menu_item", "quantity", "price", "total_price"]
    list_filter = ["cart__restaurant"]
    search_fields = ["cart__user__email", "menu_item__name"]
    readonly_fields = ["total_price"]
    autocomplete_fields = ["cart", "menu_item"]


@admin.register(Courier)
class CourierAdmin(admin.ModelAdmin):
    list_display = ["name", "phone", "transport_type", "status", "rating", "updated_at"]
    list_filter = ["transport_type", "status"]
    search_fields = ["name", "phone"]
    readonly_fields = ["created_at", "updated_at"]


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    fields = ["menu_item", "item_name", "item_price", "quantity", "total_price"]
    readonly_fields = ["total_price"]
    autocomplete_fields = ["menu_item"]


class OrderStatusHistoryInline(admin.TabularInline):
    model = OrderStatusHistory
    extra = 0
    fields = ["status", "changed_by", "comment", "created_at"]
    readonly_fields = ["created_at"]
    can_delete = False


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = [
        "order_number",
        "user",
        "restaurant",
        "courier",
        "status",
        "receive_type",
        "total_price",
        "created_at",
    ]
    list_filter = ["status", "receive_type", "payment_status", "restaurant", "created_at"]
    search_fields = ["order_number", "user__email", "user__full_name", "restaurant__name", "contact_phone"]
    readonly_fields = [
        "order_number",
        "total_price",
        "created_at",
        "updated_at",
        "completed_at",
        "cancelled_at",
    ]
    autocomplete_fields = ["user", "restaurant", "courier", "promocode"]
    inlines = [OrderItemInline, OrderStatusHistoryInline]


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ["order", "item_name", "item_price", "quantity", "total_price"]
    list_filter = ["order__restaurant"]
    search_fields = ["order__order_number", "item_name", "menu_item__name"]
    readonly_fields = ["total_price"]
    autocomplete_fields = ["order", "menu_item"]


@admin.register(OrderStatusHistory)
class OrderStatusHistoryAdmin(admin.ModelAdmin):
    list_display = ["order", "status", "changed_by", "created_at"]
    list_filter = ["status", "changed_by", "created_at"]
    search_fields = ["order__order_number", "comment"]
    readonly_fields = ["created_at"]
    autocomplete_fields = ["order"]

# Register your models here.
