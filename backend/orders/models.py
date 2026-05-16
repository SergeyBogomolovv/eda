from decimal import Decimal

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils import timezone

from promotions.models import Promocode
from restaurants.models import MenuItem, Restaurant


class Courier(models.Model):
    class TransportType(models.TextChoices):
        WALK = "walk", "Пешком"
        BIKE = "bike", "Велосипед"
        CAR = "car", "Автомобиль"

    class Status(models.TextChoices):
        FREE = "free", "Свободен"
        BUSY = "busy", "Занят"
        INACTIVE = "inactive", "Отключен"

    name = models.CharField("имя", max_length=150)
    phone = models.CharField("телефон", max_length=32, unique=True)
    transport_type = models.CharField(
        "транспорт",
        max_length=16,
        choices=TransportType.choices,
        default=TransportType.BIKE,
    )
    status = models.CharField("статус", max_length=16, choices=Status.choices, default=Status.FREE)
    rating = models.DecimalField(
        "рейтинг",
        max_digits=2,
        decimal_places=1,
        default=4.8,
        validators=[MinValueValidator(0), MaxValueValidator(5)],
    )
    created_at = models.DateTimeField("создан", auto_now_add=True)
    updated_at = models.DateTimeField("обновлен", auto_now=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "курьер"
        verbose_name_plural = "курьеры"

    def __str__(self):
        return self.name


class Cart(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        verbose_name="пользователь",
        related_name="cart",
        on_delete=models.CASCADE,
    )
    restaurant = models.ForeignKey(
        Restaurant,
        verbose_name="ресторан",
        related_name="carts",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
    )
    created_at = models.DateTimeField("создана", auto_now_add=True)
    updated_at = models.DateTimeField("обновлена", auto_now=True)

    class Meta:
        verbose_name = "корзина"
        verbose_name_plural = "корзины"

    def __str__(self):
        return f"Корзина {self.user}"

    @property
    def items_total(self):
        return sum((item.total_price for item in self.items.all()), Decimal("0.00"))


class CartItem(models.Model):
    cart = models.ForeignKey(Cart, verbose_name="корзина", related_name="items", on_delete=models.CASCADE)
    menu_item = models.ForeignKey(
        MenuItem,
        verbose_name="блюдо",
        related_name="cart_items",
        on_delete=models.CASCADE,
    )
    quantity = models.PositiveSmallIntegerField("количество", default=1)
    price = models.DecimalField("цена на момент добавления", max_digits=10, decimal_places=2)
    total_price = models.DecimalField("сумма", max_digits=10, decimal_places=2, default=0)

    class Meta:
        verbose_name = "позиция корзины"
        verbose_name_plural = "позиции корзины"
        constraints = [
            models.UniqueConstraint(fields=["cart", "menu_item"], name="unique_cart_menu_item"),
        ]

    def __str__(self):
        return f"{self.menu_item} x {self.quantity}"

    def save(self, *args, **kwargs):
        if not self.price:
            self.price = self.menu_item.price
        self.total_price = self.price * self.quantity
        super().save(*args, **kwargs)


class Order(models.Model):
    class ReceiveType(models.TextChoices):
        DELIVERY = "delivery", "Доставка"
        PICKUP = "pickup", "Самовывоз"

    class PaymentMethod(models.TextChoices):
        ON_RECEIVE = "on_receive", "При получении"

    class PaymentStatus(models.TextChoices):
        PENDING = "pending", "Ожидает оплаты"
        PAID = "paid", "Оплачен"

    class Status(models.TextChoices):
        CREATED = "created", "Создан"
        ACCEPTED = "accepted", "Принят"
        COOKING = "cooking", "Готовится"
        WAITING_COURIER = "waiting_courier", "Ожидает курьера"
        HANDED_TO_COURIER = "handed_to_courier", "Передан курьеру"
        COURIER_ON_WAY = "courier_on_way", "Курьер в пути"
        DELIVERED = "delivered", "Доставлен"
        CANCELLED = "cancelled", "Отменен"

    order_number = models.CharField("номер заказа", max_length=32, unique=True, blank=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        verbose_name="пользователь",
        related_name="orders",
        on_delete=models.PROTECT,
    )
    restaurant = models.ForeignKey(
        Restaurant,
        verbose_name="ресторан",
        related_name="orders",
        on_delete=models.PROTECT,
    )
    courier = models.ForeignKey(
        Courier,
        verbose_name="курьер",
        related_name="orders",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )
    promocode = models.ForeignKey(
        Promocode,
        verbose_name="промокод",
        related_name="orders",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
    )
    delivery_address = models.TextField("адрес доставки", blank=True)
    contact_phone = models.CharField("контактный телефон", max_length=32)
    comment = models.TextField("комментарий", blank=True)
    receive_type = models.CharField(
        "способ получения",
        max_length=16,
        choices=ReceiveType.choices,
        default=ReceiveType.DELIVERY,
    )
    payment_method = models.CharField(
        "способ оплаты",
        max_length=16,
        choices=PaymentMethod.choices,
        default=PaymentMethod.ON_RECEIVE,
    )
    payment_status = models.CharField(
        "статус оплаты",
        max_length=16,
        choices=PaymentStatus.choices,
        default=PaymentStatus.PENDING,
    )
    status = models.CharField("статус", max_length=32, choices=Status.choices, default=Status.CREATED)
    items_total = models.DecimalField("сумма блюд", max_digits=10, decimal_places=2, default=0)
    delivery_price = models.DecimalField("стоимость доставки", max_digits=10, decimal_places=2, default=150)
    discount_amount = models.DecimalField("скидка", max_digits=10, decimal_places=2, default=0)
    total_price = models.DecimalField("итоговая сумма", max_digits=10, decimal_places=2, default=0)
    estimated_delivery_minutes = models.PositiveSmallIntegerField("оценка доставки, мин", default=40)
    estimated_delivery_time = models.DateTimeField("примерное время доставки", null=True, blank=True)
    created_at = models.DateTimeField("создан", auto_now_add=True)
    updated_at = models.DateTimeField("обновлен", auto_now=True)
    completed_at = models.DateTimeField("завершен", null=True, blank=True)
    cancelled_at = models.DateTimeField("отменен", null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "заказ"
        verbose_name_plural = "заказы"

    def __str__(self):
        return self.order_number or f"Заказ #{self.pk}"

    @property
    def is_final(self):
        return self.status in {self.Status.DELIVERED, self.Status.CANCELLED}

    def save(self, *args, **kwargs):
        is_new = self.pk is None
        old_status = None
        if not is_new:
            old_status = Order.objects.filter(pk=self.pk).values_list("status", flat=True).first()

        if self.receive_type == self.ReceiveType.PICKUP:
            self.delivery_price = Decimal("0.00")
            self.courier = None

        self.total_price = max(
            self.items_total + self.delivery_price - self.discount_amount,
            Decimal("0.00"),
        )

        if not self.estimated_delivery_time:
            self.estimated_delivery_time = timezone.now() + timezone.timedelta(
                minutes=self.estimated_delivery_minutes,
            )

        if self.status == self.Status.DELIVERED and not self.completed_at:
            self.completed_at = timezone.now()
        if self.status == self.Status.CANCELLED and not self.cancelled_at:
            self.cancelled_at = timezone.now()

        super().save(*args, **kwargs)

        if is_new and not self.order_number:
            self.order_number = f"ORD-{timezone.localdate():%Y%m%d}-{self.pk:04d}"
            super().save(update_fields=["order_number"])

        if is_new:
            OrderStatusHistory.objects.create(order=self, status=self.status, changed_by=OrderStatusHistory.Actor.SYSTEM)
        elif old_status and old_status != self.status:
            OrderStatusHistory.objects.create(order=self, status=self.status, changed_by=OrderStatusHistory.Actor.SYSTEM)

        if old_status != self.status and self.status in {self.Status.DELIVERED, self.Status.CANCELLED}:
            self.release_courier()
            if self.status == self.Status.DELIVERED:
                self.accrue_bonus_points()

    def release_courier(self):
        if self.courier_id and self.courier.status == Courier.Status.BUSY:
            self.courier.status = Courier.Status.FREE
            self.courier.save(update_fields=["status", "updated_at"])

    def accrue_bonus_points(self):
        bonus_points = int(self.total_price * Decimal("0.05"))
        if bonus_points <= 0:
            return
        self.user.bonus_points = self.user.bonus_points + bonus_points
        self.user.save(update_fields=["bonus_points"])


class OrderItem(models.Model):
    order = models.ForeignKey(Order, verbose_name="заказ", related_name="items", on_delete=models.CASCADE)
    menu_item = models.ForeignKey(
        MenuItem,
        verbose_name="блюдо",
        related_name="order_items",
        on_delete=models.PROTECT,
    )
    item_name = models.CharField("название блюда", max_length=160)
    item_price = models.DecimalField("цена блюда", max_digits=10, decimal_places=2)
    quantity = models.PositiveSmallIntegerField("количество", default=1)
    total_price = models.DecimalField("сумма", max_digits=10, decimal_places=2, default=0)

    class Meta:
        verbose_name = "позиция заказа"
        verbose_name_plural = "позиции заказа"

    def __str__(self):
        return f"{self.item_name} x {self.quantity}"

    def save(self, *args, **kwargs):
        if not self.item_name:
            self.item_name = self.menu_item.name
        if not self.item_price:
            self.item_price = self.menu_item.price
        self.total_price = self.item_price * self.quantity
        super().save(*args, **kwargs)


class OrderStatusHistory(models.Model):
    class Actor(models.TextChoices):
        SYSTEM = "system", "Система"
        ADMIN = "admin", "Администратор"
        USER = "user", "Пользователь"

    order = models.ForeignKey(
        Order,
        verbose_name="заказ",
        related_name="status_history",
        on_delete=models.CASCADE,
    )
    status = models.CharField("статус", max_length=32, choices=Order.Status.choices)
    changed_by = models.CharField("кем изменен", max_length=16, choices=Actor.choices, default=Actor.SYSTEM)
    comment = models.TextField("комментарий", blank=True)
    created_at = models.DateTimeField("создано", auto_now_add=True)

    class Meta:
        ordering = ["created_at"]
        verbose_name = "история статуса"
        verbose_name_plural = "история статусов"

    def __str__(self):
        return f"{self.order} -> {self.status}"

# Create your models here.
