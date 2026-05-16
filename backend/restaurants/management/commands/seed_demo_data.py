from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone

from orders.models import Courier, Order, OrderItem, OrderStatusHistory
from promotions.models import Promocode
from restaurants.models import MenuItem, Restaurant


RESTAURANTS = [
    {
        "name": "Pizza Local",
        "description": "Пицца, паста и закуски для быстрой доставки.",
        "address": "Москва, Цветной бульвар, 12",
        "category": Restaurant.Category.PIZZA,
        "image_url": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=80",
        "delivery_time_min": 25,
        "delivery_time_max": 40,
        "rating": "4.7",
    },
    {
        "name": "Sushi Point",
        "description": "Роллы, сеты, мисо-суп и напитки.",
        "address": "Москва, ул. Арбат, 8",
        "category": Restaurant.Category.SUSHI,
        "image_url": "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1200&q=80",
        "delivery_time_min": 30,
        "delivery_time_max": 50,
        "rating": "4.6",
    },
    {
        "name": "Burger Lab",
        "description": "Бургеры, картофель, соусы и комбо-наборы.",
        "address": "Москва, ул. Покровка, 21",
        "category": Restaurant.Category.BURGERS,
        "image_url": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80",
        "delivery_time_min": 20,
        "delivery_time_max": 35,
        "rating": "4.8",
    },
    {
        "name": "Green Cafe",
        "description": "Завтраки, салаты, супы и полезные блюда.",
        "address": "Москва, Пятницкая, 33",
        "category": Restaurant.Category.CAFE,
        "image_url": "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
        "delivery_time_min": 25,
        "delivery_time_max": 45,
        "rating": "4.5",
    },
    {
        "name": "Sweet Box",
        "description": "Десерты, чизкейки, эклеры и кофе.",
        "address": "Москва, Никольская, 10",
        "category": Restaurant.Category.DESSERTS,
        "image_url": "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=1200&q=80",
        "delivery_time_min": 20,
        "delivery_time_max": 35,
        "rating": "4.9",
    },
    {
        "name": "Drink Station",
        "description": "Кофе, лимонады, смузи и холодные напитки.",
        "address": "Москва, ул. Мясницкая, 17",
        "category": Restaurant.Category.DRINKS,
        "image_url": "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=1200&q=80",
        "delivery_time_min": 15,
        "delivery_time_max": 30,
        "rating": "4.4",
    },
]

MENU_ITEMS = [
    ("Pizza Local", "Маргарита", "Томатный соус, моцарелла, базилик.", "590.00", MenuItem.Category.MAIN, "420 г", True, 0, "https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?auto=format&fit=crop&w=900&q=80"),
    ("Pizza Local", "Пепперони", "Пепперони, моцарелла, томатный соус.", "690.00", MenuItem.Category.MAIN, "450 г", True, 10, "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=900&q=80"),
    ("Pizza Local", "Паста Альфредо", "Паста, сливочный соус, пармезан.", "540.00", MenuItem.Category.MAIN, "330 г", False, 0, "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=900&q=80"),
    ("Pizza Local", "Лимонад", "Домашний лимонад с лимоном и мятой.", "190.00", MenuItem.Category.DRINKS, "400 мл", False, 0, "https://images.unsplash.com/photo-1621263764928-df1444c5e859?auto=format&fit=crop&w=900&q=80"),
    ("Sushi Point", "Филадельфия", "Лосось, сливочный сыр, рис.", "720.00", MenuItem.Category.MAIN, "280 г", True, 0, "https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?auto=format&fit=crop&w=900&q=80"),
    ("Sushi Point", "Сет Мини", "Набор роллов для одного.", "990.00", MenuItem.Category.MAIN, "520 г", True, 15, "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?auto=format&fit=crop&w=900&q=80"),
    ("Sushi Point", "Мисо-суп", "Мисо-бульон, тофу, водоросли.", "250.00", MenuItem.Category.SOUPS, "300 мл", False, 0, "https://images.unsplash.com/photo-1607301406259-dfb186e15de8?auto=format&fit=crop&w=900&q=80"),
    ("Sushi Point", "Матча айс", "Холодный матча-латте.", "290.00", MenuItem.Category.DRINKS, "350 мл", False, 0, "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=900&q=80"),
    ("Burger Lab", "Классик бургер", "Говядина, сыр, салат, фирменный соус.", "520.00", MenuItem.Category.MAIN, "360 г", True, 0, "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=80"),
    ("Burger Lab", "Чизбургер", "Говядина, двойной сыр, маринованные огурцы.", "560.00", MenuItem.Category.MAIN, "380 г", True, 0, "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=900&q=80"),
    ("Burger Lab", "Картофель фри", "Хрустящий картофель и соус.", "220.00", MenuItem.Category.SNACKS, "180 г", False, 0, "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=80"),
    ("Burger Lab", "Кола", "Газированный напиток.", "160.00", MenuItem.Category.DRINKS, "330 мл", False, 0, "https://images.unsplash.com/photo-1581636625402-29b2a704ef13?auto=format&fit=crop&w=900&q=80"),
    ("Green Cafe", "Боул с курицей", "Курица, рис, овощи, соус.", "640.00", MenuItem.Category.MAIN, "420 г", True, 0, "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80"),
    ("Green Cafe", "Томатный суп", "Томаты, базилик, сливки.", "360.00", MenuItem.Category.SOUPS, "300 г", False, 0, "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=900&q=80"),
    ("Green Cafe", "Греческий салат", "Овощи, фета, оливки.", "430.00", MenuItem.Category.SALADS, "260 г", False, 0, "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=80"),
    ("Green Cafe", "Смузи манго", "Манго, банан, апельсиновый сок.", "330.00", MenuItem.Category.DRINKS, "350 мл", True, 0, "https://images.unsplash.com/photo-1505252585461-04db1eb84625?auto=format&fit=crop&w=900&q=80"),
    ("Sweet Box", "Чизкейк", "Классический чизкейк с ягодным соусом.", "390.00", MenuItem.Category.DESSERTS, "160 г", True, 0, "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=80"),
    ("Sweet Box", "Эклер ванильный", "Заварное тесто и ванильный крем.", "220.00", MenuItem.Category.DESSERTS, "90 г", False, 0, "https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=900&q=80"),
    ("Sweet Box", "Брауни", "Шоколадный брауни с орехом.", "310.00", MenuItem.Category.DESSERTS, "130 г", True, 5, "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=80"),
    ("Sweet Box", "Капучино", "Кофе с молочной пеной.", "240.00", MenuItem.Category.DRINKS, "250 мл", False, 0, "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=900&q=80"),
    ("Drink Station", "Айс латте", "Холодный кофе с молоком.", "260.00", MenuItem.Category.DRINKS, "400 мл", True, 0, "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80"),
    ("Drink Station", "Ягодный лимонад", "Ягоды, лимон, газированная вода.", "290.00", MenuItem.Category.DRINKS, "450 мл", True, 0, "https://images.unsplash.com/photo-1563223771-375783ee91ad?auto=format&fit=crop&w=900&q=80"),
    ("Drink Station", "Матча латте", "Матча, молоко, лед.", "320.00", MenuItem.Category.DRINKS, "350 мл", False, 0, "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?auto=format&fit=crop&w=900&q=80"),
    ("Drink Station", "Круассан", "Слоеный круассан с маслом.", "210.00", MenuItem.Category.SNACKS, "90 г", False, 0, "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=80"),
]


class Command(BaseCommand):
    help = "Create or update demo users, restaurants, menu items, couriers and promocode."

    def handle(self, *args, **options):
        User = get_user_model()
        self.create_users(User)
        restaurants = self.create_restaurants()
        menu_items = self.create_menu_items(restaurants)
        couriers = self.create_couriers()
        self.create_promocode()
        self.create_orders(User, restaurants, menu_items, couriers)
        self.stdout.write(self.style.SUCCESS("Demo data created or updated."))

    def create_users(self, User):
        admin, _ = User.objects.update_or_create(
            email="admin@example.com",
            defaults={
                "full_name": "Администратор",
                "phone": "+79990000001",
                "role": User.Role.ADMIN,
                "is_staff": True,
                "is_superuser": True,
                "is_active": True,
            },
        )
        admin.set_password("admin12345")
        admin.save()

        user, _ = User.objects.update_or_create(
            email="user@example.com",
            defaults={
                "full_name": "Иван Петров",
                "phone": "+79990000002",
                "address": "Москва, ул. Тверская, 1",
                "role": User.Role.USER,
                "is_active": True,
            },
        )
        user.set_password("user12345")
        user.save()

        second_user, _ = User.objects.update_or_create(
            email="anna@example.com",
            defaults={
                "full_name": "Анна Смирнова",
                "phone": "+79990000003",
                "address": "Москва, ул. Лесная, 5",
                "role": User.Role.USER,
                "is_active": True,
            },
        )
        second_user.set_password("user12345")
        second_user.save()

    def create_restaurants(self):
        restaurants = {}
        for item in RESTAURANTS:
            payload = item.copy()
            name = payload.pop("name")
            payload["rating"] = Decimal(payload["rating"])
            restaurant, _ = Restaurant.objects.update_or_create(name=name, defaults=payload)
            restaurants[name] = restaurant
        return restaurants

    def create_menu_items(self, restaurants):
        menu_items = {}
        for restaurant_name, name, description, price, category, weight, is_popular, discount_percent, image_url in MENU_ITEMS:
            menu_item, _ = MenuItem.objects.update_or_create(
                restaurant=restaurants[restaurant_name],
                name=name,
                defaults={
                    "description": description,
                    "price": Decimal(price),
                    "image_url": image_url,
                    "category": category,
                    "weight": weight,
                    "is_available": True,
                    "is_popular": is_popular,
                    "discount_percent": discount_percent,
                },
            )
            menu_items[(restaurant_name, name)] = menu_item
        return menu_items

    def create_couriers(self):
        couriers = []
        for name, phone, transport in [
            ("Алексей", "+79991110001", Courier.TransportType.BIKE),
            ("Мария", "+79991110002", Courier.TransportType.CAR),
            ("Денис", "+79991110003", Courier.TransportType.WALK),
            ("Ирина", "+79991110004", Courier.TransportType.BIKE),
            ("Никита", "+79991110005", Courier.TransportType.CAR),
        ]:
            courier, _ = Courier.objects.update_or_create(
                phone=phone,
                defaults={"name": name, "transport_type": transport, "status": Courier.Status.FREE},
            )
            couriers.append(courier)
        return couriers

    def create_promocode(self):
        Promocode.objects.update_or_create(
            code="FOOD10",
            defaults={
                "discount_type": Promocode.DiscountType.PERCENT,
                "discount_value": Decimal("10.00"),
                "starts_at": timezone.now() - timezone.timedelta(days=1),
                "expires_at": timezone.now() + timezone.timedelta(days=30),
                "is_active": True,
            },
        )

    def create_orders(self, User, restaurants, menu_items, couriers):
        user = User.objects.get(email="user@example.com")
        second_user = User.objects.get(email="anna@example.com")
        today = timezone.localdate()
        specs = [
            {
                "number": f"ORD-{today:%Y%m%d}-D001",
                "user": user,
                "restaurant": restaurants["Pizza Local"],
                "items": [menu_items[("Pizza Local", "Маргарита")], menu_items[("Pizza Local", "Лимонад")]],
                "status": Order.Status.CREATED,
                "courier": None,
            },
            {
                "number": f"ORD-{today:%Y%m%d}-D002",
                "user": user,
                "restaurant": restaurants["Burger Lab"],
                "items": [menu_items[("Burger Lab", "Классик бургер")], menu_items[("Burger Lab", "Картофель фри")]],
                "status": Order.Status.COOKING,
                "courier": couriers[0],
            },
            {
                "number": f"ORD-{today:%Y%m%d}-D003",
                "user": second_user,
                "restaurant": restaurants["Sushi Point"],
                "items": [menu_items[("Sushi Point", "Филадельфия")], menu_items[("Sushi Point", "Мисо-суп")]],
                "status": Order.Status.COURIER_ON_WAY,
                "courier": couriers[1],
            },
            {
                "number": f"ORD-{today:%Y%m%d}-D004",
                "user": second_user,
                "restaurant": restaurants["Sweet Box"],
                "items": [menu_items[("Sweet Box", "Чизкейк")], menu_items[("Sweet Box", "Капучино")]],
                "status": Order.Status.DELIVERED,
                "courier": None,
            },
            {
                "number": f"ORD-{today:%Y%m%d}-D005",
                "user": user,
                "restaurant": restaurants["Green Cafe"],
                "items": [menu_items[("Green Cafe", "Боул с курицей")]],
                "status": Order.Status.CANCELLED,
                "courier": None,
            },
        ]

        for spec in specs:
            items_total = sum((item.price for item in spec["items"]), Decimal("0.00"))
            delivery_price = Decimal("150.00")
            total_price = items_total + delivery_price
            order, _ = Order.objects.update_or_create(
                order_number=spec["number"],
                defaults={
                    "user": spec["user"],
                    "restaurant": spec["restaurant"],
                    "courier": spec["courier"],
                    "delivery_address": spec["user"].address,
                    "contact_phone": spec["user"].phone,
                    "comment": "Демо-заказ",
                    "receive_type": Order.ReceiveType.DELIVERY,
                    "payment_method": Order.PaymentMethod.ON_RECEIVE,
                    "payment_status": Order.PaymentStatus.PENDING,
                    "status": spec["status"],
                    "items_total": items_total,
                    "delivery_price": delivery_price,
                    "discount_amount": Decimal("0.00"),
                    "total_price": total_price,
                    "estimated_delivery_minutes": 40,
                    "estimated_delivery_time": timezone.now() + timezone.timedelta(minutes=40),
                    "completed_at": timezone.now() if spec["status"] == Order.Status.DELIVERED else None,
                    "cancelled_at": timezone.now() if spec["status"] == Order.Status.CANCELLED else None,
                },
            )
            order.items.all().delete()
            for item in spec["items"]:
                OrderItem.objects.create(
                    order=order,
                    menu_item=item,
                    item_name=item.name,
                    item_price=item.price,
                    quantity=1,
                )
            order.status_history.all().delete()
            self.create_status_history(order, spec["status"])

        busy_courier_ids = {spec["courier"].id for spec in specs if spec["courier"]}
        Courier.objects.exclude(id__in=busy_courier_ids).update(status=Courier.Status.FREE)
        Courier.objects.filter(id__in=busy_courier_ids).update(status=Courier.Status.BUSY)

    def create_status_history(self, order, target_status):
        sequence = [
            Order.Status.CREATED,
            Order.Status.ACCEPTED,
            Order.Status.COOKING,
            Order.Status.WAITING_COURIER,
            Order.Status.HANDED_TO_COURIER,
            Order.Status.COURIER_ON_WAY,
            Order.Status.DELIVERED,
        ]
        if target_status == Order.Status.CANCELLED:
            statuses = [Order.Status.CREATED, Order.Status.CANCELLED]
        else:
            statuses = sequence[: sequence.index(target_status) + 1]

        for status in statuses:
            OrderStatusHistory.objects.create(
                order=order,
                status=status,
                changed_by=OrderStatusHistory.Actor.SYSTEM,
                comment="Демо-история",
            )
