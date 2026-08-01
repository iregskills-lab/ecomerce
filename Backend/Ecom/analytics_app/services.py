import datetime

from django.db.models import Count, F, Q, Sum
from django.db.models.functions import TruncDate
from django.utils import timezone

from accounts.models import User
from order_managment.models import Order, OrderItem

TREND_DAYS = 30
TOP_LIMIT = 5
_CANCELLED = Q(status=Order.Status.CANCELLED)


def _period_dates(days):
    today = timezone.now().date()
    start = today - datetime.timedelta(days=days - 1)
    return start, today


def get_trend(days=TREND_DAYS):
    """Service: daily revenue + order trend for the last N days (zero-filled).
    Used by analytics_trend and analytics_overview views."""
    start, end = _period_dates(days)
    rows = (
        Order.objects.exclude(_CANCELLED)
        .filter(created_at__date__gte=start, created_at__date__lte=end)
        .annotate(day=TruncDate("created_at"))
        .values("day")
        .annotate(orders=Count("id"), revenue=Sum("total"))
        .order_by("day")
    )
    by_day = {row["day"]: row for row in rows}
    series = []
    for offset in range(days):
        day = start + datetime.timedelta(days=offset)
        row = by_day.get(day)
        series.append(
            {
                "date": day.isoformat(),
                "orders": row["orders"] if row else 0,
                "revenue": str(row["revenue"]) if row and row["revenue"] else "0",
            }
        )
    return series


def get_status_mix():
    """Service: order counts by status over all time.
    Used by analytics_status_mix view."""
    rows = Order.objects.values("status").annotate(count=Count("id")).order_by("status")
    return [{"status": row["status"], "count": row["count"]} for row in rows]


def get_category_performance():
    """Service: units sold and revenue per category.
    Used by analytics_categories view."""
    rows = (
        OrderItem.objects.exclude(order__status=Order.Status.CANCELLED)
        .filter(product__category__isnull=False)
        .values("product__category__id", category_name=F("product__category__name"))
        .annotate(units=Sum("quantity"), revenue=Sum(F("quantity") * F("unit_price")))
        .order_by("-revenue")
    )
    return [
        {
            "category": row["category_name"],
            "units": row["units"],
            "revenue": str(row["revenue"] or 0),
        }
        for row in rows
    ]


def get_customer_analytics(days=TREND_DAYS):
    """Service: new vs returning customers, repeat rate, and AOV over a period.
    Used by analytics_customers view."""
    start, end = _period_dates(days)

    order_users = (
        Order.objects.exclude(_CANCELLED)
        .filter(created_at__date__gte=start, created_at__date__lte=end)
    )

    user_orders = (
        order_users.values("customer_id")
        .annotate(order_count=Count("id"))
        .order_by("customer_id")
    )
    unique_customers = user_orders.count()
    repeat_customers = sum(1 for u in user_orders if u["order_count"] > 1)

    new_customers = User.objects.filter(
        date_joined__date__gte=start,
        date_joined__date__lte=end,
    ).count()

    revenue = order_users.aggregate(total=Sum("total"))["total"] or 0
    avg_order_value = revenue / order_users.count() if order_users.count() else 0

    return {
        "start": start.isoformat(),
        "end": end.isoformat(),
        "unique_customers": unique_customers,
        "repeat_customers": repeat_customers,
        "new_customers": new_customers,
        "repeat_rate": round(repeat_customers / unique_customers, 4) if unique_customers else 0,
        "avg_order_value": str(round(avg_order_value, 2)),
    }


def get_overview(days=TREND_DAYS):
    """Service: combined analytics overview for the dashboard/analytics page.
    Used by analytics_overview view."""
    start, end = _period_dates(days)
    orders = Order.objects.exclude(_CANCELLED).filter(
        created_at__date__gte=start,
        created_at__date__lte=end,
    )
    agg = orders.aggregate(
        revenue=Sum("total"),
        orders=Count("id"),
        units=Sum("items__quantity"),
        customers=Count("customer_id", distinct=True),
    )
    agg = {k: (v or 0) for k, v in agg.items()}
    avg_order_value = agg["revenue"] / agg["orders"] if agg["orders"] else 0

    top_products = (
        OrderItem.objects.exclude(order__status=Order.Status.CANCELLED)
        .values("product_id", product_name=F("product__name"))
        .annotate(units=Sum("quantity"))
        .order_by("-units")[:TOP_LIMIT]
    )

    return {
        "start": start.isoformat(),
        "end": end.isoformat(),
        "kpis": {
            "revenue": str(agg["revenue"]),
            "orders": agg["orders"],
            "units_sold": agg["units"],
            "customers": agg["customers"],
            "avg_order_value": str(round(avg_order_value, 2)),
        },
        "trend": get_trend(days),
        "status_mix": get_status_mix(),
        "top_products": [
            {
                "product_id": r["product_id"],
                "name": r["product_name"],
                "units": r["units"],
            }
            for r in top_products
            if r["product_id"] is not None
        ],
    }
