from .models import Product


def get_all_products():
    return Product.objects.all()


def create_product(data):
    return Product.objects.create(**data)


def update_product(product_id, data):
    product = Product.objects.get(id=product_id)
    for field, value in data.items():
        setattr(product, field, value)
    product.save()
    return product


def delete_product(product_id):
    product = Product.objects.get(id=product_id)
    product.delete()
