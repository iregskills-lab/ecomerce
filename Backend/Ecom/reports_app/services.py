import csv
import datetime
from io import StringIO

from django.db.models import Count, F, Sum
from django.db.models.functions import TruncDate, TruncMonth, TruncWeek
from django.utils import timezone

from order_managment.models import Order, OrderItem
from products_app.models import Product

# Inline defaults (left out of settings.py per project preference).
DEFAULT_DAYS = 30
MAX_DAYS = 365
DEFAULT_GROUP = "day"
DEFAULT_LIMIT = 10

_GROUP_FN = {
    "day": TruncDate,
    "week": TruncWeek,
    "month": TruncMonth,
}


def _range_from_params(params):
    """Service helper: resolve start/end dates from query params with defaults."""
    today = timezone.now().date()
    start = params.get("start")
    end = params.get("end")
    start = datetime.date.fromisoformat(start) if start else today - datetime.timedelta(days=DEFAULT_DAYS - 1)
    end = datetime.date.fromisoformat(end) if end else today
    if (end - start).days > MAX_DAYS:
        start = end - datetime.timedelta(days=MAX_DAYS - 1)
    return start, end


def get_sales_report(params):
    """Service: revenue, orders, AOV, and units sold over a range, grouped by period.
    Used by report_sales view."""
    start, end = _range_from_params(params)
    group = params.get("group", DEFAULT_GROUP)
    trunc = _GROUP_FN.get(group, TruncDate)

    orders = Order.objects.exclude(status=Order.Status.CANCELLED).filter(
        created_at__date__gte=start,
        created_at__date__lte=end,
    )
    summary = orders.aggregate(
        revenue=Sum("total"),
        order_count=Count("id"),
        units_sold=Sum("items__quantity"),
    )
    summary = {k: (v or 0) for k, v in summary.items()}

    series = (
        orders.annotate(period=trunc("created_at"))
        .values("period")
        .annotate(
            orders=Count("id"),
            revenue=Sum("total"),
            units=Sum("items__quantity"),
        )
        .order_by("period")
    )

    avg_order_value = summary["revenue"] / summary["order_count"] if summary["order_count"] else 0

    return {
        "start": start.isoformat(),
        "end": end.isoformat(),
        "group": group,
        "summary": {
            "revenue": str(summary["revenue"]),
            "orders": summary["order_count"],
            "avg_order_value": str(round(avg_order_value, 2)),
            "units_sold": summary["units_sold"],
        },
        "series": [
            {
                "period": row["period"].isoformat(),
                "orders": row["orders"],
                "revenue": str(row["revenue"] or 0),
                "units": row["units"] or 0,
            }
            for row in series
        ],
    }


def sales_report_csv(params):
    """Service: build a CSV string of the sales report series.
    Used by report_sales_export view."""
    report = get_sales_report(params)
    buf = StringIO()
    writer = csv.writer(buf)
    writer.writerow(["Period", "Orders", "Revenue", "Units Sold"])
    for row in report["series"]:
        writer.writerow([row["period"], row["orders"], row["revenue"], row["units"]])
    return buf.getvalue()


def get_inventory_report():
    """Service: current stock levels and inventory value.
    Used by report_inventory view."""
    products = Product.objects.all()
    low_stock = products.filter(stock_quantity__lte=F("reorder_level"))
    report = products.aggregate(
        product_count=Count("id"),
        total_units=Sum("stock_quantity"),
        inventory_value=Sum(F("price") * F("stock_quantity")),
    )
    report = {k: (v or 0) for k, v in report.items()}
    report["low_stock_count"] = low_stock.count()
    report["out_of_stock_count"] = products.filter(stock_quantity__lte=0).count()
    report["low_stock_items"] = [
        {"id": p.id, "name": p.name, "sku": p.sku, "stock": p.stock_quantity}
        for p in low_stock[:DEFAULT_LIMIT]
    ]
    return report


def get_orders_report():
    """Service: order counts and value by status.
    Used by report_orders view."""
    rows = (
        Order.objects.values("status")
        .annotate(count=Count("id"), value=Sum("total"))
        .order_by("status")
    )
    return [
        {"status": row["status"], "count": row["count"], "value": str(row["value"] or 0)}
        for row in rows
    ]


def get_top_products_report(params):
    """Service: top products by units sold, with revenue.
    Used by report_top_products view."""
    limit = int(params.get("limit", DEFAULT_LIMIT))
    rows = (
        OrderItem.objects.exclude(order__status=Order.Status.CANCELLED)
        .values("product_id", product_name=F("product__name"))
        .annotate(units=Sum("quantity"), revenue=Sum(F("quantity") * F("unit_price")))
        .order_by("-units")[:limit]
    )
    return [
        {
            "product_id": row["product_id"],
            "name": row["product_name"],
            "units": row["units"],
            "revenue": str(row["revenue"] or 0),
        }
        for row in rows
        if row["product_id"] is not None
    ]
