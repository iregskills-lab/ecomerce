from .models import Product


def get_all_products():
    return Product.objects.all()


def create_product(data, files=None):
    product = Product(
        name=data.get('name'),
        price=data.get('price'),
        description=data.get('description', ''),
    )
    if files and 'image' in files:
        product.image = files['image']
    product.save()
    return product


def update_product(product_id, data, files=None):
    product = Product.objects.get(id=product_id)
    for field in ['name', 'price', 'description']:
        if field in data:
            setattr(product, field, data[field])
    if files and 'image' in files:
        product.image = files['image']
    product.save()
    return product


def delete_product(product_id):
    Product.objects.get(id=product_id).delete()
