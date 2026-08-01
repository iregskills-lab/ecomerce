from django.urls import path
from . import views

urlpatterns = [
    path("reports/sales/", views.report_sales, name="report-sales"),
    path("reports/sales/export.csv", views.report_sales_export, name="report-sales-export"),
    path("reports/inventory/", views.report_inventory, name="report-inventory"),
    path("reports/orders/", views.report_orders, name="report-orders"),
    path("reports/top-products/", views.report_top_products, name="report-top-products"),
]
