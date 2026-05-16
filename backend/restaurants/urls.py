from rest_framework.routers import DefaultRouter

from .views import MenuItemViewSet, RestaurantViewSet

router = DefaultRouter()
router.register("restaurants", RestaurantViewSet, basename="restaurant")
router.register("menu-items", MenuItemViewSet, basename="menu-item")

urlpatterns = router.urls
