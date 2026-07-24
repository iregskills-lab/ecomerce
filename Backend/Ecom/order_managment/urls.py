from django.urls import path
from . import views

urlpatterns = [
    # Admin endpoints
    path("orders/admin/", views.order_list_admin, name="order-list-admin"),
    path("orders/admin/<int:order_id>/", views.order_detail_admin, name="order-detail-admin"),
    path("orders/<int:order_id>/status/", views.order_status_update, name="order-status-update"),
    # User endpoints (create before <id> to avoid matching "create" as an id)
    path("orders/create/", views.order_create, name="order-create"),
    path("orders/", views.order_list_user, name="order-list-user"),
    path("orders/<int:order_id>/", views.order_detail_user, name="order-detail-user"),
]
