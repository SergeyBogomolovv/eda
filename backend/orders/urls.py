from rest_framework.routers import DefaultRouter

from .views import CartViewSet, UserOrderViewSet

router = DefaultRouter()
router.register("cart", CartViewSet, basename="cart")
router.register("orders", UserOrderViewSet, basename="order")

urlpatterns = router.urls
