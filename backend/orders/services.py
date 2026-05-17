from decimal import Decimal

from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from promotions.models import Promocode
from restaurants.models import MenuItem, Restaurant

from .models import Cart, CartItem, Courier, Order, OrderItem, OrderStatusHistory


DELIVERY_PRICE = Decimal("150.00")
ACTIVE_STATUSES = [
    Order.Status.CREATED,
    Order.Status.ACCEPTED,
    Order.Status.COOKING,
    Order.Status.WAITING_COURIER,
    Order.Status.HANDED_TO_COURIER,
    Order.Status.COURIER_ON_WAY,
]
NEXT_STATUS = {
    Order.Status.CREATED: Order.Status.ACCEPTED,
    Order.Status.ACCEPTED: Order.Status.COOKING,
    Order.Status.COOKING: Order.Status.WAITING_COURIER,
    Order.Status.WAITING_COURIER: Order.Status.HANDED_TO_COURIER,
    Order.Status.HANDED_TO_COURIER: Order.Status.COURIER_ON_WAY,
    Order.Status.COURIER_ON_WAY: Order.Status.DELIVERED,
}


def get_user_cart(user):
    cart, _ = Cart.objects.get_or_create(user=user)
    return cart


def ensure_menu_item_can_be_ordered(menu_item):
    if not menu_item.is_available:
        raise ValidationError("Блюдо недоступно.")
    if menu_item.restaurant.status != Restaurant.Status.OPEN or not menu_item.restaurant.is_visible:
        raise ValidationError("Ресторан сейчас не принимает заказы.")


@transaction.atomic
def add_item_to_cart(user, menu_item_id, quantity=1):
    quantity = int(quantity)
    if quantity < 1:
        raise ValidationError("Количество должно быть больше 0.")
    menu_item = MenuItem.objects.select_related("restaurant").get(pk=menu_item_id)
    ensure_menu_item_can_be_ordered(menu_item)
    cart = get_user_cart(user)
    if cart.restaurant_id and cart.restaurant_id != menu_item.restaurant_id:
        cart.items.all().delete()
    cart.restaurant = menu_item.restaurant
    cart.save(update_fields=["restaurant", "updated_at"])
    item, created = CartItem.objects.get_or_create(
        cart=cart,
        menu_item=menu_item,
        defaults={"quantity": quantity, "price": menu_item.price},
    )
    if not created:
        item.quantity += quantity
        item.save()
    return cart


@transaction.atomic
def update_cart_item(user, item_id, quantity):
    quantity = int(quantity)
    cart = get_user_cart(user)
    item = cart.items.get(pk=item_id)
    if quantity <= 0:
        item.delete()
        if not cart.items.exists():
            cart.restaurant = None
            cart.save(update_fields=["restaurant", "updated_at"])
        return cart
    item.quantity = quantity
    item.save()
    return cart


def calculate_discount(items_total, promocode_code):
    if not promocode_code:
        return Decimal("0.00"), None
    try:
        promocode = Promocode.objects.get(code=promocode_code.upper())
    except Promocode.DoesNotExist as exc:
        raise ValidationError("Промокод не найден.") from exc
    if not promocode.is_valid_now:
        raise ValidationError("Промокод не активен.")
    if promocode.discount_type == Promocode.DiscountType.PERCENT:
        discount = items_total * promocode.discount_value / Decimal("100")
    else:
        discount = promocode.discount_value
    if discount >= items_total:
        raise ValidationError("Скидка не может быть больше суммы блюд.")
    return discount.quantize(Decimal("0.01")), promocode


def cart_summary(cart, promocode_code=None, receive_type=Order.ReceiveType.DELIVERY):
    items_total = cart.items_total
    delivery_price = Decimal("0.00") if receive_type == Order.ReceiveType.PICKUP else DELIVERY_PRICE
    discount_amount, promocode = calculate_discount(items_total, promocode_code)
    total_price = max(items_total + delivery_price - discount_amount, Decimal("0.00"))
    return {
        "items_total": items_total,
        "delivery_price": delivery_price,
        "discount_amount": discount_amount,
        "total_price": total_price,
        "promocode": promocode,
    }


def assign_free_courier():
    courier = Courier.objects.select_for_update().filter(status=Courier.Status.FREE).order_by("id").first()
    if not courier:
        return None
    courier.status = Courier.Status.BUSY
    courier.save(update_fields=["status", "updated_at"])
    return courier


def assign_courier_to_waiting_order(courier):
    if not courier or courier.status != Courier.Status.FREE:
        return None

    order = (
        Order.objects.select_for_update()
        .filter(
            receive_type=Order.ReceiveType.DELIVERY,
            courier__isnull=True,
            status__in=ACTIVE_STATUSES,
        )
        .order_by("created_at")
        .first()
    )
    if not order:
        return None

    order.courier = courier
    order.save(update_fields=["courier", "updated_at"])
    courier.status = Courier.Status.BUSY
    courier.save(update_fields=["status", "updated_at"])
    return order


@transaction.atomic
def create_order_from_cart(user, payload):
    cart = get_user_cart(user)
    cart_items = list(cart.items.select_related("menu_item", "menu_item__restaurant"))
    if not cart_items or not cart.restaurant_id:
        raise ValidationError("Корзина пуста.")
    restaurant = cart.restaurant
    if restaurant.status != Restaurant.Status.OPEN or not restaurant.is_visible:
        raise ValidationError("Ресторан сейчас не принимает заказы.")
    for item in cart_items:
        ensure_menu_item_can_be_ordered(item.menu_item)

    receive_type = payload.get("receive_type", Order.ReceiveType.DELIVERY)
    delivery_address = payload.get("delivery_address", user.address)
    if receive_type == Order.ReceiveType.DELIVERY and not delivery_address:
        raise ValidationError("Для доставки нужен адрес.")
    contact_phone = payload.get("contact_phone") or user.phone
    if not contact_phone:
        raise ValidationError("Укажите контактный телефон.")

    summary = cart_summary(cart, payload.get("promocode"), receive_type)
    courier = assign_free_courier() if receive_type == Order.ReceiveType.DELIVERY else None
    order = Order.objects.create(
        user=user,
        restaurant=restaurant,
        courier=courier,
        promocode=summary["promocode"],
        delivery_address=delivery_address,
        contact_phone=contact_phone,
        comment=payload.get("comment", ""),
        receive_type=receive_type,
        payment_method=Order.PaymentMethod.ON_RECEIVE,
        payment_status=Order.PaymentStatus.PENDING,
        status=Order.Status.CREATED,
        items_total=summary["items_total"],
        delivery_price=summary["delivery_price"],
        discount_amount=summary["discount_amount"],
        estimated_delivery_minutes=payload.get("estimated_delivery_minutes", 40),
    )
    for cart_item in cart_items:
        OrderItem.objects.create(
            order=order,
            menu_item=cart_item.menu_item,
            item_name=cart_item.menu_item.name,
            item_price=cart_item.price,
            quantity=cart_item.quantity,
        )
    cart.items.all().delete()
    cart.restaurant = None
    cart.save(update_fields=["restaurant", "updated_at"])
    return order


def validate_status_transition(order, new_status):
    if order.status in {Order.Status.DELIVERED, Order.Status.CANCELLED}:
        raise ValidationError("Финальный статус нельзя изменить.")
    if new_status == Order.Status.CANCELLED:
        return
    if order.receive_type == Order.ReceiveType.DELIVERY and not order.courier_id:
        raise ValidationError("Нельзя продвинуть заказ, пока курьер не назначен.")
    if NEXT_STATUS.get(order.status) != new_status:
        raise ValidationError("Недопустимый переход статуса.")


@transaction.atomic
def change_order_status(order, new_status, actor=OrderStatusHistory.Actor.SYSTEM, comment=""):
    order = Order.objects.select_for_update().select_related("courier", "user").get(pk=order.pk)
    validate_status_transition(order, new_status)
    released_courier = order.courier if new_status in {Order.Status.DELIVERED, Order.Status.CANCELLED} else None
    update_fields = {"status": new_status, "updated_at": timezone.now()}
    if new_status == Order.Status.DELIVERED:
        update_fields["completed_at"] = timezone.now()
    if new_status == Order.Status.CANCELLED:
        update_fields["cancelled_at"] = timezone.now()
    Order.objects.filter(pk=order.pk).update(**update_fields)
    order.refresh_from_db()
    OrderStatusHistory.objects.create(order=order, status=new_status, changed_by=actor, comment=comment)
    if new_status in {Order.Status.DELIVERED, Order.Status.CANCELLED}:
        order.release_courier()
        if released_courier:
            released_courier.refresh_from_db()
            assign_courier_to_waiting_order(released_courier)
        if new_status == Order.Status.DELIVERED:
            order.accrue_bonus_points()
    return order


def simulate_next_status(order):
    next_status = NEXT_STATUS.get(order.status)
    if not next_status:
        raise ValidationError("Для текущего статуса нет следующего шага.")
    return change_order_status(order, next_status, OrderStatusHistory.Actor.SYSTEM, "Симуляция статуса")
