from django.urls import path
from . import views

urlpatterns = [
    path("inventory/", views.inventory_list, name="inventory-list"),
    path("inventory/movements/", views.inventory_movements, name="inventory-movements"),
    path("inventory/adjust/", views.inventory_adjust, name="inventory-adjust"),
    path("inventory/low-stock/", views.inventory_low_stock, name="inventory-low-stock"),
    path("inventory/summary/", views.inventory_summary, name="inventory-summary"),
]
