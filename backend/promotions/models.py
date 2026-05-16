from django.core.validators import MinValueValidator
from django.db import models
from django.utils import timezone


class Promocode(models.Model):
    class DiscountType(models.TextChoices):
        PERCENT = "percent", "Процент"
        FIXED = "fixed", "Фиксированная сумма"

    code = models.CharField("код", max_length=32, unique=True)
    discount_type = models.CharField(
        "тип скидки",
        max_length=16,
        choices=DiscountType.choices,
        default=DiscountType.PERCENT,
    )
    discount_value = models.DecimalField(
        "размер скидки",
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
    )
    starts_at = models.DateTimeField("начало действия")
    expires_at = models.DateTimeField("конец действия")
    is_active = models.BooleanField("активен", default=True)
    created_at = models.DateTimeField("создан", auto_now_add=True)
    updated_at = models.DateTimeField("обновлен", auto_now=True)

    class Meta:
        ordering = ["code"]
        verbose_name = "промокод"
        verbose_name_plural = "промокоды"

    def __str__(self):
        return self.code

    @property
    def is_valid_now(self):
        now = timezone.now()
        return self.is_active and self.starts_at <= now <= self.expires_at

# Create your models here.
