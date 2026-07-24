from django.urls import path
from . import views

urlpatterns = [
    # Product endpoints
    path("products/", views.product_list_public, name="product-list"),
    path("products/create/", views.product_create, name="product-create"),
    path("products/<int:product_id>/", views.product_detail, name="product-detail"),
    # Category endpoints
    path("categories/", views.category_list_public, name="category-list"),
    path("categories/create/", views.category_create, name="category-create"),
    path("categories/<int:category_id>/", views.category_detail, name="category-detail"),
]
