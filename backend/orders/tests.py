from django.contrib.auth import get_user_model
from django.core.management import call_command
from rest_framework.test import APITestCase

from orders.models import Courier, Order, OrderItem
from restaurants.models import MenuItem


class ApiIntegrationTests(APITestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_demo_data", verbosity=0)

    def login(self, email="user@example.com", password="user12345"):
        response = self.client.post(
            "/api/auth/login/",
            {"email": email, "password": password},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {response.data['token']}")
        return response.data["user"]

    def test_registration_validation_and_duplicate_email(self):
        short_password = self.client.post(
            "/api/auth/register/",
            {
                "email": "new@example.com",
                "full_name": "Новый пользователь",
                "phone": "+70000000001",
                "password": "12345",
                "password_confirm": "12345",
            },
            format="json",
        )
        self.assertEqual(short_password.status_code, 400)
        self.assertIn("password", short_password.data)

        created = self.client.post(
            "/api/auth/register/",
            {
                "email": "new@example.com",
                "full_name": "Новый пользователь",
                "phone": "+70000000001",
                "password": "123456",
                "password_confirm": "123456",
            },
            format="json",
        )
        self.assertEqual(created.status_code, 201)

        duplicate = self.client.post(
            "/api/auth/register/",
            {
                "email": "new@example.com",
                "full_name": "Дубль",
                "phone": "+70000000002",
                "password": "123456",
                "password_confirm": "123456",
            },
            format="json",
        )
        self.assertEqual(duplicate.status_code, 400)
        self.assertIn("email", duplicate.data)

    def test_login_wrong_password_returns_400(self):
        response = self.client.post(
            "/api/auth/login/",
            {"email": "user@example.com", "password": "wrong"},
            format="json",
        )
        self.assertEqual(response.status_code, 400)

    def test_create_order_from_cart_copies_price_assigns_courier_and_clears_cart(self):
        self.login()
        menu_item = MenuItem.objects.filter(is_available=True, restaurant__status="open").first()
        original_price = menu_item.price

        add_response = self.client.post(
            "/api/cart/items/",
            {"menu_item_id": menu_item.id, "quantity": 2},
            format="json",
        )
        self.assertEqual(add_response.status_code, 201)

        menu_item.price = original_price + 100
        menu_item.save(update_fields=["price"])

        order_response = self.client.post(
            "/api/orders/",
            {
                "receive_type": "delivery",
                "delivery_address": "Москва, тест",
                "contact_phone": "+79990000002",
                "promocode": "FOOD10",
            },
            format="json",
        )
        self.assertEqual(order_response.status_code, 201)
        order = Order.objects.get(pk=order_response.data["id"])
        order_item = OrderItem.objects.get(order=order)

        self.assertEqual(order_item.item_price, original_price)
        self.assertIsNotNone(order.courier)
        self.assertEqual(order.courier.status, Courier.Status.BUSY)
        self.assertEqual(self.client.get("/api/cart/").data["items"], [])

    def test_status_transition_validation_courier_release_and_bonus(self):
        user = get_user_model().objects.get(email="user@example.com")
        self.login("admin@example.com", "admin12345")
        order = Order.objects.filter(status=Order.Status.CREATED, courier__isnull=False).first()
        if order is None:
            order = Order.objects.filter(status=Order.Status.COOKING).first()
            order.status = Order.Status.CREATED
            order.save(update_fields=["status"])

        bad_response = self.client.post(
            f"/api/admin/orders/{order.id}/change-status/",
            {"status": "cooking"},
            format="json",
        )
        self.assertEqual(bad_response.status_code, 400)

        for status in [
            Order.Status.ACCEPTED,
            Order.Status.COOKING,
            Order.Status.WAITING_COURIER,
            Order.Status.HANDED_TO_COURIER,
            Order.Status.COURIER_ON_WAY,
            Order.Status.DELIVERED,
        ]:
            response = self.client.post(
                f"/api/admin/orders/{order.id}/change-status/",
                {"status": status},
                format="json",
            )
            self.assertEqual(response.status_code, 200)

        order.refresh_from_db()
        user.refresh_from_db()
        if order.courier:
            order.courier.refresh_from_db()
            self.assertEqual(order.courier.status, Courier.Status.FREE)
        self.assertGreater(user.bonus_points, 0)

    def test_non_admin_cannot_open_admin_api(self):
        self.login()
        response = self.client.get("/api/admin/dashboard/")
        self.assertEqual(response.status_code, 403)
