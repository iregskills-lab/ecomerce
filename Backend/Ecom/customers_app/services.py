from decimal import Decimal

from django.db.models import (
    Count,
    DecimalField,
    Max,
    Q,
    Sum,
)
from django.db.models.functions import Coalesce

from accounts.models import User
from order_managment.models import Order

_CANCELLED = Q(orders__status=Order.Status.CANCELLED)


def get_customers():
    """Service: return all users with role='user' annotated with order metrics.
    Used by customer_list view."""
    return (
        User.objects.filter(role=User.Role.USER)
        .annotate(
            total_orders=Count("orders"),
            total_spent=Coalesce(Sum("orders__total", filter=~_CANCELLED), Decimal("0")),
            last_order=Max("orders__created_at", filter=~_CANCELLED),
        )
        .order_by("-total_spent", "username")
    )


def get_customer_by_id(customer_id):
    """Service: return a single customer with metrics, or None.
    Used by customer_detail view."""
    try:
        return (
            User.objects.filter(role=User.Role.USER)
            .annotate(
                total_orders=Count("orders"),
                total_spent=Coalesce(Sum("orders__total", filter=~_CANCELLED), Decimal("0")),
                avg_order_value=Coalesce(
                    Sum("orders__total", filter=~_CANCELLED)
                    / Count(
                        "orders__id",
                        distinct=True,
                        filter=~_CANCELLED,
                    ),
                    Decimal("0"),
                    output_field=DecimalField(max_digits=12, decimal_places=2),
                ),
                last_order=Max("orders__created_at", filter=~_CANCELLED),
            )
            .get(id=customer_id)
        )
    except User.DoesNotExist:
        return None


def get_customer_orders(customer):
    """Service: return all orders for a customer (newest first).
    Used by customer_detail view."""
    return (
        Order.objects.select_related("customer")
        .prefetch_related("items__product")
        .filter(customer=customer)
        .order_by("-created_at")
    )
