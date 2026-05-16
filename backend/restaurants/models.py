from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class Restaurant(models.Model):
    class Category(models.TextChoices):
        PIZZA = "pizza", "Пицца"
        SUSHI = "sushi", "Суши"
        BURGERS = "burgers", "Бургеры"
        CAFE = "cafe", "Кафе"
        DESSERTS = "desserts", "Десерты"
        DRINKS = "drinks", "Напитки"
        OTHER = "other", "Другое"

    class Status(models.TextChoices):
        OPEN = "open", "Открыт"
        CLOSED = "closed", "Закрыт"
        HIDDEN = "hidden", "Скрыт"

    name = models.CharField("название", max_length=160)
    description = models.TextField("описание", blank=True)
    address = models.CharField("адрес", max_length=255)
    category = models.CharField("категория", max_length=32, choices=Category.choices)
    image_url = models.URLField("URL изображения", blank=True)
    delivery_time_min = models.PositiveSmallIntegerField("доставка от, мин", default=20)
    delivery_time_max = models.PositiveSmallIntegerField("доставка до, мин", default=45)
    rating = models.DecimalField(
        "рейтинг",
        max_digits=2,
        decimal_places=1,
        default=4.5,
        validators=[MinValueValidator(0), MaxValueValidator(5)],
    )
    status = models.CharField("статус", max_length=16, choices=Status.choices, default=Status.OPEN)
    is_visible = models.BooleanField("виден пользователям", default=True)
    created_at = models.DateTimeField("создан", auto_now_add=True)
    updated_at = models.DateTimeField("обновлен", auto_now=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "ресторан"
        verbose_name_plural = "рестораны"

    def __str__(self):
        return self.name


class MenuItem(models.Model):
    class Category(models.TextChoices):
        MAIN = "main", "Основные блюда"
        SNACKS = "snacks", "Закуски"
        SOUPS = "soups", "Супы"
        SALADS = "salads", "Салаты"
        DRINKS = "drinks", "Напитки"
        DESSERTS = "desserts", "Десерты"
        OTHER = "other", "Другое"

    restaurant = models.ForeignKey(
        Restaurant,
        verbose_name="ресторан",
        related_name="menu_items",
        on_delete=models.CASCADE,
    )
    name = models.CharField("название", max_length=160)
    description = models.TextField("описание", blank=True)
    price = models.DecimalField("цена", max_digits=10, decimal_places=2)
    image_url = models.URLField("URL изображения", blank=True)
    category = models.CharField("категория", max_length=32, choices=Category.choices)
    weight = models.CharField("вес/объем", max_length=64, blank=True)
    is_available = models.BooleanField("доступно", default=True)
    is_popular = models.BooleanField("популярное", default=False)
    discount_percent = models.PositiveSmallIntegerField(
        "скидка, %",
        default=0,
        validators=[MaxValueValidator(100)],
    )
    created_at = models.DateTimeField("создано", auto_now_add=True)
    updated_at = models.DateTimeField("обновлено", auto_now=True)

    class Meta:
        ordering = ["restaurant", "category", "name"]
        verbose_name = "блюдо"
        verbose_name_plural = "блюда"

    def __str__(self):
        return f"{self.restaurant}: {self.name}"

# Create your models here.
