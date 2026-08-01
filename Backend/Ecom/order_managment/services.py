from django.db.models import Prefetch
from django.db import transaction
from .models import Order, OrderItem
from products_app.models import Product
from inventory_management.services import apply_order_to_stock, restore_order_stock
from site_settings_app.services import get_site_settings


def get_all_orders():
    """Service: returns all orders with customer, items, and product details.
    Used by order_list_admin view."""
    return Order.objects.prefetch_related(
        Prefetch(
            "items",
            queryset=OrderItem.objects.select_related("product"),
        )
    ).select_related("customer").all()


def get_order_by_id(order_id):
    """Service: returns a single order with related data, or None.
    Used by order_detail and order_status_update views."""
    try:
        return Order.objects.prefetch_related(
            Prefetch(
                "items",
                queryset=OrderItem.objects.select_related("product"),
            )
        ).select_related("customer").get(id=order_id)
    except Order.DoesNotExist:
        return None


def update_order_status(order_id, new_status):
    """Service: updates the status of an order.
    Decrements stock on placement (already applied at creation) and restores
    stock when cancelled. Re-applies stock if moved out of cancelled.
    Used by order_status_update view."""
    order = Order.objects.get(id=order_id)
    old_status = order.status
    order.status = new_status

    if new_status == Order.Status.CANCELLED:
        restore_order_stock(order)
    elif old_status == Order.Status.CANCELLED:
        apply_order_to_stock(order)

    order.save()
    return order


def get_user_orders(user):
    """Service: returns orders for a specific user.
    Used by order_list_user view."""
    return Order.objects.prefetch_related(
        Prefetch(
            "items",
            queryset=OrderItem.objects.select_related("product"),
        )
    ).filter(customer=user).all()


def get_user_order_by_id(user, order_id):
    """Service: returns a single order for a specific user, or None.
    Used by order_detail_user view."""
    try:
        return Order.objects.prefetch_related(
            Prefetch(
                "items",
                queryset=OrderItem.objects.select_related("product"),
            )
        ).get(id=order_id, customer=user)
    except Order.DoesNotExist:
        return None


@transaction.atomic
def create_order(user, items_data):
    """Service: creates an order with items for a user.
    Expects items_data as list of {"product_id": int, "quantity": int}.
    Freezes unit_price from Product.price at time of order.
    Used by order_create view."""
    total = 0
    order_items = []

    for item in items_data:
        product = Product.objects.get(id=item["product_id"])
        quantity = item["quantity"]
        unit_price = product.price
        subtotal = float(unit_price) * quantity
        total += subtotal
        order_items.append((product, quantity, unit_price))

    order = Order.objects.create(customer=user, total=total)

    for product, quantity, unit_price in order_items:
        OrderItem.objects.create(
            order=order,
            product=product,
            quantity=quantity,
            unit_price=unit_price,
        )

    if get_site_settings().auto_deduct_stock:
        apply_order_to_stock(order, user=user)

    return order
