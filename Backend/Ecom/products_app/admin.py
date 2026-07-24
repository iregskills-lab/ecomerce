from django.contrib import admin
from .models import Category, Product


class CategoryAdmin(admin.ModelAdmin):
    prepopulated_fields = {"slug": ("name",)}
    list_display = ("name", "slug", "created_at")
    search_fields = ("name",)


class ProductAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "price", "stock_quantity")
    list_filter = ("category",)
    search_fields = ("name", "sku")


admin.site.register(Category, CategoryAdmin)
admin.site.register(Product, ProductAdmin)
