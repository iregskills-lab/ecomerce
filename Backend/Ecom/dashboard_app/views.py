from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import BasePermission
from rest_framework.response import Response
from .services import get_kpis, get_recent_orders, get_top_products, get_trend


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'


def _order_data(order):
    return {
        "id": order.id,
        "customer": order.customer.username,
        "status": order.status,
        "total": str(order.total),
        "items_count": order.items.count(),
        "created_at": order.created_at.isoformat(),
    }


@api_view(["GET"])
@permission_classes([IsAdmin])
def dashboard_summary(request):
    """Admin: aggregated dashboard metrics, recent orders, top products, and trend."""
    orders = get_recent_orders()
    top_products = [
        {
            "product_id": row["product_id"],
            "name": row["product_name"],
            "units": row["units"],
        }
        for row in get_top_products()
        if row["product_id"] is not None
    ]
    return Response(
        {
            "kpis": get_kpis(),
            "recent_orders": [_order_data(o) for o in orders],
            "top_products": top_products,
            "trend": get_trend(),
        }
    )
