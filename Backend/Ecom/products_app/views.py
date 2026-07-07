from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from .services import get_all_products, create_product, update_product, delete_product


@api_view(["GET", "POST"])
@permission_classes([AllowAny])
def product_list(request):
    if request.method == "GET":
        products = get_all_products()
        data = [
            {
                "id": p.id,
                "name": p.name,
                "price": str(p.price),
                "description": p.description,
            }
            for p in products
        ]
        return Response(data)

    if request.method == "POST":
        product = create_product(request.data)
        return Response(
            {
                "id": product.id,
                "name": product.name,
                "price": str(product.price),
                "description": product.description,
            },
            status=status.HTTP_201_CREATED,
        )


@api_view(["PUT", "DELETE"])
@permission_classes([AllowAny])
def product_detail(request, product_id):
    if request.method == "PUT":
        product = update_product(product_id, request.data)
        return Response(
            {
                "id": product.id,
                "name": product.name,
                "price": str(product.price),
                "description": product.description,
            }
        )

    if request.method == "DELETE":
        delete_product(product_id)
        return Response(status=status.HTTP_204_NO_CONTENT)
