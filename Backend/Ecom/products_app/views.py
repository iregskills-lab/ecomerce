from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, BasePermission
from rest_framework.response import Response
from rest_framework import status
from .services import (
    get_all_products,
    create_product,
    update_product,
    delete_product,
    get_all_categories,
    get_category_by_id,
    create_category,
    update_category,
    delete_category,
)


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'


def product_data(product, request):
    return {
        "id": product.id,
        "name": product.name,
        "category": {
            "id": product.category.id,
            "name": product.category.name,
            "slug": product.category.slug,
        } if product.category else None,
        "price": str(product.price),
        "sku": product.sku,
        "stock_quantity": product.stock_quantity,
        "description": product.description,
        "image": request.build_absolute_uri(product.image.url) if product.image else None,
        "created_at": product.created_at.isoformat(),
    }


def category_data(category):
    return {
        "id": category.id,
        "name": category.name,
        "slug": category.slug,
        "created_at": category.created_at.isoformat(),
    }


# --------------------------------------------------
# Product Views
# --------------------------------------------------


@api_view(["GET"])
@permission_classes([AllowAny])
def product_list_public(request):
    """Public: list all products, optionally filtered by ?category=<slug>."""
    category_slug = request.query_params.get("category", None)
    products = get_all_products(category_slug=category_slug)
    return Response([product_data(p, request) for p in products])


@api_view(["POST"])
@permission_classes([IsAdmin])
def product_create(request):
    """Admin: create a new product. 'category' should be a category id."""
    product = create_product(request.data, request.FILES)
    return Response(product_data(product, request), status=status.HTTP_201_CREATED)


@api_view(["PUT", "DELETE"])
@permission_classes([IsAdmin])
def product_detail(request, product_id):
    """Admin: update or delete a product by id."""
    if request.method == "PUT":
        product = update_product(product_id, request.data, request.FILES)
        return Response(product_data(product, request))

    if request.method == "DELETE":
        delete_product(product_id)
        return Response(status=status.HTTP_204_NO_CONTENT)


# --------------------------------------------------
# Category Views
# --------------------------------------------------


@api_view(["GET"])
@permission_classes([AllowAny])
def category_list_public(request):
    """Public: list all categories."""
    categories = get_all_categories()
    return Response([category_data(c) for c in categories])


@api_view(["POST"])
@permission_classes([IsAdmin])
def category_create(request):
    """Admin: create a new category. Expects 'name' (and optionally 'slug')."""
    category = create_category(request.data)
    return Response(category_data(category), status=status.HTTP_201_CREATED)


@api_view(["GET", "PUT", "DELETE"])
@permission_classes([IsAdmin])
def category_detail(request, category_id):
    """Admin: retrieve, update, or delete a category by id."""
    if request.method == "GET":
        category = get_category_by_id(category_id)
        if not category:
            return Response({"error": "Category not found"}, status=status.HTTP_404_NOT_FOUND)
        return Response(category_data(category))

    if request.method == "PUT":
        category = update_category(category_id, request.data)
        return Response(category_data(category))

    if request.method == "DELETE":
        delete_category(category_id)
        return Response(status=status.HTTP_204_NO_CONTENT)
