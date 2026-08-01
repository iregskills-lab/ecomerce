from django.db import transaction
from django.db.models import F, Sum
from .models import StockMovement
from products_app.models import Product


# --------------------------------------------------
# Stock Adjustment Services
# --------------------------------------------------


@transaction.atomic
def adjust_stock(product_id, quantity_change, movement_type, reason="", user=None):
    """Service: adjust a product's stock by a signed quantity change and log a
    StockMovement. Rejects changes that would drive stock below zero.
    Used by inventory_adjust view and by order apply/restore services."""
    product = Product.objects.select_for_update().get(id=product_id)
    new_stock = product.stock_quantity + quantity_change
    if new_stock < 0:
        raise ValueError(f"Not enough stock for product '{product.name}' (only {product.stock_quantity} available)")

    product.stock_quantity = new_stock
    product.save(update_fields=["stock_quantity"])

    StockMovement.objects.create(
        product=product,
        quantity_change=quantity_change,
        movement_type=movement_type,
        reason=reason,
        created_by=user,
    )
    return product


def _movement_type_is_valid(movement_type):
    return movement_type in dict(StockMovement.MovementType.choices)


# --------------------------------------------------
# Order ↔ Stock Integration Services
# --------------------------------------------------


def apply_order_to_stock(order, user=None):
    """Service: decrement stock for each item in an order and log SALE
    movements. Called after an order is created. No-op if already applied.
    Used by order create."""
    if order.stock_handled:
        return
    for item in order.items.select_related("product"):
        if item.product:
            adjust_stock(
                item.product.id,
                -item.quantity,
                StockMovement.MovementType.SALE,
                reason=f"Order #{order.id}",
                user=user,
            )
    order.stock_handled = True
    order.save(update_fields=["stock_handled"])


def restore_order_stock(order, user=None):
    """Service: increment stock back for each item in an order and log RETURN
    movements. Called when an order is cancelled. No-op unless previously applied.
    Used by order status update."""
    if not order.stock_handled:
        return
    for item in order.items.select_related("product"):
        if item.product:
            adjust_stock(
                item.product.id,
                item.quantity,
                StockMovement.MovementType.RETURN,
                reason=f"Order #{order.id} cancelled",
                user=user,
            )
    order.stock_handled = False
    order.save(update_fields=["stock_handled"])


# --------------------------------------------------
# Reporting Services
# --------------------------------------------------


def get_stock_movements(product_id=None):
    """Service: returns all stock movements, optionally filtered by product.
    Used by inventory_movements view."""
    qs = StockMovement.objects.select_related("product", "created_by").all()
    if product_id:
        qs = qs.filter(product_id=product_id)
    return qs


def get_low_stock_products():
    """Service: returns products whose stock is at or below their reorder level.
    Used by inventory_low_stock view."""
    return Product.objects.filter(stock_quantity__lte=F("reorder_level"))


def get_inventory_summary():
    """Service: returns aggregate inventory metrics.
    Used by inventory_summary view."""
    total_items = Product.objects.aggregate(total=Sum("stock_quantity"))["total"] or 0
    low_stock = get_low_stock_products().count()
    out_of_stock = Product.objects.filter(stock_quantity__lte=0).count()
    product_count = Product.objects.count()
    return {
        "product_count": product_count,
        "total_items": total_items,
        "low_stock": low_stock,
        "out_of_stock": out_of_stock,
    }
