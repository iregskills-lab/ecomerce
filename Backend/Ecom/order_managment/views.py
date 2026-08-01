from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, BasePermission, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from .models import Order
from products_app.models import Product
from .services import (
    get_all_orders,
    get_order_by_id,
    update_order_status,
    get_user_orders,
    get_user_order_by_id,
    create_order,
)


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'


def order_data(order):
    return {
        "id": order.id,
        "customer": {
            "id": order.customer.id,
            "username": order.customer.username,
        },
        "status": order.status,
        "total": str(order.total),
        "items": [
            {
                "id": item.id,
                "product": {
                    "id": item.product.id,
                    "name": item.product.name,
                } if item.product else None,
                "quantity": item.quantity,
                "unit_price": str(item.unit_price),
            }
            for item in order.items.all()
        ],
        "created_at": order.created_at.isoformat(),
        "updated_at": order.updated_at.isoformat(),
    }


@api_view(["GET"])
@permission_classes([IsAdmin])
def order_list_admin(request):
    """Admin: list all orders with customer, items, and product details."""
    orders = get_all_orders()
    return Response([order_data(o) for o in orders])


@api_view(["GET"])
@permission_classes([IsAdmin])
def order_detail_admin(request, order_id):
    """Admin: get a single order with full details."""
    order = get_order_by_id(order_id)
    if not order:
        return Response({"error": "Order not found"}, status=status.HTTP_404_NOT_FOUND)
    return Response(order_data(order))


@api_view(["PUT"])
@permission_classes([IsAdmin])
def order_status_update(request, order_id):
    """Admin: update the status of an order.
    Expects {"status": "shipped"}."""
    new_status = request.data.get("status")
    if not new_status:
        return Response(
            {"error": "status is required"},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if new_status not in dict(Order.Status.choices):
        return Response(
            {"error": f"Invalid status. Choose from: {', '.join(dict(Order.Status.choices).keys())}"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        order = update_order_status(order_id, new_status)
    except Order.DoesNotExist:
        return Response({"error": "Order not found"}, status=status.HTTP_404_NOT_FOUND)
    except ValueError as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    return Response(order_data(order))


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def order_list_user(request):
    """User: list own orders with items and product details."""
    orders = get_user_orders(request.user)
    return Response([order_data(o) for o in orders])


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def order_detail_user(request, order_id):
    """User: get a single one of their own orders."""
    order = get_user_order_by_id(request.user, order_id)
    if not order:
        return Response({"error": "Order not found"}, status=status.HTTP_404_NOT_FOUND)
    return Response(order_data(order))


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def order_create(request):
    """User: place a new order.
    Expects {"items": [{"product_id": 1, "quantity": 2}, ...]}."""
    items_data = request.data.get("items")
    if not items_data or not isinstance(items_data, list):
        return Response(
            {"error": "items must be a non-empty list"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        order = create_order(request.user, items_data)
    except Product.DoesNotExist:
        return Response(
            {"error": "One or more products not found"},
            status=status.HTTP_400_BAD_REQUEST,
        )
    except ValueError as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    return Response(order_data(order), status=status.HTTP_201_CREATED)
