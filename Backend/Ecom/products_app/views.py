from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated, BasePermission
from rest_framework.response import Response
from rest_framework import status
from .services import get_all_products, create_product, update_product, delete_product


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'


def product_data(product, request):
    return {
        "id": product.id,
        "name": product.name,
        "price": str(product.price),
        "description": product.description,
        "image": request.build_absolute_uri(product.image.url) if product.image else None,
    }


@api_view(["GET"])
@permission_classes([AllowAny])
def product_list_public(request):
    products = get_all_products()
    return Response([product_data(p, request) for p in products])


@api_view(["POST"])
@permission_classes([IsAdmin])
def product_create(request):
    product = create_product(request.data, request.FILES)
    return Response(product_data(product, request), status=status.HTTP_201_CREATED)


@api_view(["PUT", "DELETE"])
@permission_classes([IsAdmin])
def product_detail(request, product_id):
    if request.method == "PUT":
        product = update_product(product_id, request.data, request.FILES)
        return Response(product_data(product, request))

    if request.method == "DELETE":
        delete_product(product_id)
        return Response(status=status.HTTP_204_NO_CONTENT)
