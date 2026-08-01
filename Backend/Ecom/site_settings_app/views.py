from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import BasePermission
from rest_framework.response import Response
from .services import get_site_settings, update_site_settings, settings_data


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'


@api_view(["GET", "PUT"])
@permission_classes([IsAdmin])
def site_settings(request):
    """Admin: get or update platform settings."""
    settings = get_site_settings()
    if request.method == "GET":
        return Response(settings_data(settings))
    settings = update_site_settings(request.data)
    return Response(settings_data(settings))
