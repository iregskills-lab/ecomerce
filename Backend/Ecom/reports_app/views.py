from django.http import HttpResponse
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import BasePermission
from rest_framework.response import Response
from .services import (
    get_sales_report,
    sales_report_csv,
    get_inventory_report,
    get_orders_report,
    get_top_products_report,
)


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'


@api_view(["GET"])
@permission_classes([IsAdmin])
def report_sales(request):
    """Admin: sales summary + grouped series over a date range.
    Query: ?start=&end=&group=day|week|month"""
    return Response(get_sales_report(request.query_params))


@api_view(["GET"])
@permission_classes([IsAdmin])
def report_sales_export(request):
    """Admin: download the sales report as CSV."""
    csv_data = sales_report_csv(request.query_params)
    response = HttpResponse(csv_data, content_type="text/csv")
    response["Content-Disposition"] = 'attachment; filename="sales_report.csv"'
    return response


@api_view(["GET"])
@permission_classes([IsAdmin])
def report_inventory(request):
    """Admin: current inventory value, stock levels, and low-stock items."""
    return Response(get_inventory_report())


@api_view(["GET"])
@permission_classes([IsAdmin])
def report_orders(request):
    """Admin: order counts and value grouped by status."""
    return Response(get_orders_report())


@api_view(["GET"])
@permission_classes([IsAdmin])
def report_top_products(request):
    """Admin: top products by units sold. Query: ?limit=N"""
    return Response(get_top_products_report(request.query_params))
