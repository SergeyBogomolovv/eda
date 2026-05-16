from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as DjangoUserAdmin

from .models import User


@admin.register(User)
class UserAdmin(DjangoUserAdmin):
    model = User
    ordering = ["email"]
    list_display = ["email", "full_name", "phone", "role", "bonus_points", "is_blocked", "is_staff"]
    list_filter = ["role", "is_blocked", "is_staff", "is_active", "date_joined"]
    search_fields = ["email", "full_name", "phone"]
    readonly_fields = ["last_login", "date_joined"]
    fieldsets = [
        (None, {"fields": ["email", "password"]}),
        ("Личные данные", {"fields": ["full_name", "phone", "address", "avatar_url"]}),
        ("Роль и статус", {"fields": ["role", "bonus_points", "is_blocked", "is_active"]}),
        ("Права", {"fields": ["is_staff", "is_superuser", "groups", "user_permissions"]}),
        ("Даты", {"fields": ["last_login", "date_joined"]}),
    ]
    add_fieldsets = [
        (
            None,
            {
                "classes": ["wide"],
                "fields": ["email", "full_name", "phone", "password1", "password2", "role", "is_staff", "is_superuser"],
            },
        ),
    ]

# Register your models here.
