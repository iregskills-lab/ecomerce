import datetime

from django.db.models import Count, F, Sum
from django.db.models.functions import TruncDate
from django.utils import timezone

from products_app.models import Product
from order_managment.models import Order, OrderItem


def get_kpis():
    """Service: aggregate high-level store metrics.
    Used by dashboard_summary view."""
    from inventory_management.services import get_inventory_summary

    inventory = get_inventory_summary()
    revenue = (
        Order.objects.exclude(status=Order.Status.CANCELLED)
        .aggregate(total=Sum("total"))["total"]
        or 0
    )
    return {
        "products": inventory["product_count"],
        "orders": Order.objects.count(),
        "revenue": str(revenue),
        "low_stock": inventory["low_stock"],
        "out_of_stock": inventory["out_of_stock"],
        "total_items": inventory["total_items"],
    }


def get_recent_orders(limit=5):
    """Service: return the most recent orders (excluding cancelled by default).
    Used by dashboard_summary view."""
    return (
        Order.objects.select_related("customer")
        .exclude(status=Order.Status.CANCELLED)
        .order_by("-created_at")[:limit]
    )


def get_top_products(limit=5):
    """Service: return top products by total units sold across all order items.
    Used by dashboard_summary view."""
    return (
        OrderItem.objects.exclude(order__status=Order.Status.CANCELLED)
        .values("product_id", product_name=F("product__name"))
        .annotate(units=Sum("quantity"))
        .order_by("-units")[:limit]
    )


def get_trend(days=30):
    """Service: return per-day order count and revenue for the last N days.
    Missing days are filled with zeros. Used by dashboard_summary view."""
    end = timezone.now()
    start = end - datetime.timedelta(days=days - 1)

    rows = (
        Order.objects.exclude(status=Order.Status.CANCELLED)
        .filter(created_at__date__gte=start.date(), created_at__date__lte=end.date())
        .annotate(day=TruncDate("created_at"))
        .values("day")
        .annotate(orders=Count("id"), revenue=Sum("total"))
        .order_by("day")
    )
    by_day = {row["day"]: row for row in rows}

    trend = []
    for offset in range(days):
        day = (start + datetime.timedelta(days=offset)).date()
        row = by_day.get(day)
        trend.append(
            {
                "date": day.isoformat(),
                "orders": row["orders"] if row else 0,
                "revenue": str(row["revenue"]) if row and row["revenue"] else "0",
            }
        )
    return trend
