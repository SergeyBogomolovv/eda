from rest_framework import viewsets

from accounts.permissions import IsAdminRole

from .models import Promocode
from .serializers import PromocodeSerializer


class AdminPromocodeViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAdminRole]
    queryset = Promocode.objects.all().order_by("code")
    serializer_class = PromocodeSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        active = self.request.query_params.get("active")
        search = self.request.query_params.get("search")
        if active in {"true", "false"}:
            queryset = queryset.filter(is_active=active == "true")
        if search:
            queryset = queryset.filter(code__icontains=search)
        return queryset
