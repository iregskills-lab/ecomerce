from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import BasePermission
from rest_framework.response import Response
from .services import (
    get_trend,
    get_status_mix,
    get_category_performance,
    get_customer_analytics,
    get_overview,
)


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'


def _days(param):
    try:
        days = int(param)
        return min(max(days, 1), 365)
    except (TypeError, ValueError):
        return 30


@api_view(["GET"])
@permission_classes([IsAdmin])
def analytics_overview(request):
    """Admin: KPIs, trend, status mix, and top products for a period. Query: ?days=N"""
    return Response(get_overview(_days(request.query_params.get("days"))))


@api_view(["GET"])
@permission_classes([IsAdmin])
def analytics_trend(request):
    """Admin: daily revenue/order trend. Query: ?days=N"""
    return Response(get_trend(_days(request.query_params.get("days"))))


@api_view(["GET"])
@permission_classes([IsAdmin])
def analytics_status_mix(request):
    """Admin: order count by status."""
    return Response(get_status_mix())


@api_view(["GET"])
@permission_classes([IsAdmin])
def analytics_categories(request):
    """Admin: units and revenue per category."""
    return Response(get_category_performance())


@api_view(["GET"])
@permission_classes([IsAdmin])
def analytics_customers(request):
    """Admin: new vs returning customers, repeat rate, AOV. Query: ?days=N"""
    return Response(get_customer_analytics(_days(request.query_params.get("days"))))
