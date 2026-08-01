from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import BasePermission
from rest_framework.response import Response
from rest_framework import status
from products_app.models import Product
from .models import StockMovement
from .services import (
    adjust_stock,
    get_stock_movements,
    get_low_stock_products,
    get_inventory_summary,
)


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'


def inventory_product_data(product):
    return {
        "id": product.id,
        "name": product.name,
        "sku": product.sku,
        "stock_quantity": product.stock_quantity,
        "reorder_level": product.reorder_level,
        "status": (
            "out" if product.stock_quantity <= 0
            else "low" if product.stock_quantity <= product.reorder_level
            else "in_stock"
        ),
    }


def movement_data(movement):
    return {
        "id": movement.id,
        "product": {
            "id": movement.product.id,
            "name": movement.product.name,
            "sku": movement.product.sku,
        },
        "quantity_change": movement.quantity_change,
        "movement_type": movement.movement_type,
        "reason": movement.reason,
        "created_by": (
            movement.created_by.username if movement.created_by else None
        ),
        "created_at": movement.created_at.isoformat(),
    }


@api_view(["GET"])
@permission_classes([IsAdmin])
def inventory_list(request):
    """Admin: list all products with current stock, reorder level, and status."""
    products = Product.objects.all().order_by("name")
    return Response([inventory_product_data(p) for p in products])


@api_view(["GET"])
@permission_classes([IsAdmin])
def inventory_movements(request):
    """Admin: list stock movements, optionally filtered by ?product=<id>."""
    product_id = request.query_params.get("product", None)
    movements = get_stock_movements(product_id=product_id)
    return Response([movement_data(m) for m in movements])


@api_view(["POST"])
@permission_classes([IsAdmin])
def inventory_adjust(request):
    """Admin: manually adjust stock.
    Expects {"product": <id>, "quantity": <+/-int>, "reason": "<optional>",
    "movement_type": "restock"|"adjustment"}."""
    product_id = request.data.get("product")
    quantity = request.data.get("quantity")

    if not product_id or quantity is None:
        return Response(
            {"error": "product and quantity are required"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        quantity = int(quantity)
    except (TypeError, ValueError):
        return Response(
            {"error": "quantity must be an integer"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    movement_type = request.data.get("movement_type", "adjustment")
    if movement_type not in dict(StockMovement.MovementType.choices):
        return Response(
            {"error": f"Invalid movement_type. Choose from: {', '.join(dict(StockMovement.MovementType.choices).keys())}"},
            status=status.HTTP_400_BAD_REQUEST,
        )

    reason = request.data.get("reason", "")
    try:
        product = adjust_stock(
            product_id,
            quantity,
            movement_type,
            reason=reason,
            user=request.user,
        )
    except Product.DoesNotExist:
        return Response(
            {"error": "Product not found"},
            status=status.HTTP_404_NOT_FOUND,
        )
    except ValueError as e:
        return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    return Response(inventory_product_data(product))


@api_view(["GET"])
@permission_classes([IsAdmin])
def inventory_low_stock(request):
    """Admin: list products at or below their reorder level."""
    products = get_low_stock_products().order_by("stock_quantity")
    return Response([inventory_product_data(p) for p in products])


@api_view(["GET"])
@permission_classes([IsAdmin])
def inventory_summary(request):
    """Admin: return aggregate inventory metrics."""
    return Response(get_inventory_summary())
