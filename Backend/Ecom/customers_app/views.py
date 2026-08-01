from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import BasePermission
from rest_framework.response import Response
from rest_framework import status
from .services import get_customers, get_customer_by_id, get_customer_orders


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'


def customer_summary(customer):
    return {
        "id": customer.id,
        "username": customer.username,
        "email": customer.email,
        "phone_number": customer.phone_number,
        "total_orders": customer.total_orders,
        "total_spent": str(customer.total_spent),
        "avg_order_value": str(customer.avg_order_value)
        if hasattr(customer, "avg_order_value")
        else None,
        "last_order": customer.last_order.isoformat() if customer.last_order else None,
        "joined_at": customer.date_joined.isoformat(),
    }


def order_data(order):
    return {
        "id": order.id,
        "status": order.status,
        "total": str(order.total),
        "items_count": order.items.count(),
        "created_at": order.created_at.isoformat(),
    }


@api_view(["GET"])
@permission_classes([IsAdmin])
def customer_list(request):
    """Admin: list all customers (role='user') with order metrics."""
    customers = get_customers()
    return Response([customer_summary(c) for c in customers])


@api_view(["GET"])
@permission_classes([IsAdmin])
def customer_detail(request, customer_id):
    """Admin: get a customer's profile, metrics, and full order history."""
    customer = get_customer_by_id(customer_id)
    if not customer:
        return Response(
            {"error": "Customer not found"},
            status=status.HTTP_404_NOT_FOUND,
        )
    orders = get_customer_orders(customer)
    data = customer_summary(customer)
    data["orders"] = [order_data(o) for o in orders]
    return Response(data)
