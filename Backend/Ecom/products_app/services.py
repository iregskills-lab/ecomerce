from django.utils.text import slugify
from .models import Category, Product


# --------------------------------------------------
# Category Services
# --------------------------------------------------


def get_all_categories():
    """Service: returns all categories ordered by name."""
    return Category.objects.all().order_by("name")


def get_category_by_id(category_id):
    """Service: returns a single category by its id, or None."""
    try:
        return Category.objects.get(id=category_id)
    except Category.DoesNotExist:
        return None


def get_category_by_slug(slug):
    """Service: returns a single category by its slug, or None."""
    try:
        return Category.objects.get(slug=slug)
    except Category.DoesNotExist:
        return None


def create_category(data):
    """Service: creates and returns a new Category."""
    name = data.get("name")
    slug = data.get("slug") or slugify(name)
    category = Category(name=name, slug=slug)
    category.save()
    return category


def update_category(category_id, data):
    """Service: updates an existing Category and returns it."""
    category = Category.objects.get(id=category_id)
    if "name" in data:
        category.name = data["name"]
    if "slug" in data:
        category.slug = data["slug"]
    elif "name" in data:
        category.slug = slugify(data["name"])
    category.save()
    return category


def delete_category(category_id):
    """Service: deletes a Category by id. Products in this category
    will have their category set to NULL (on_delete=SET_NULL)."""
    Category.objects.get(id=category_id).delete()


# --------------------------------------------------
# Product Services
# --------------------------------------------------


def get_all_products(category_slug=None):
    """Service: returns all products, optionally filtered by category slug.
    Uses select_related to avoid N+1 queries on the category FK."""
    qs = Product.objects.select_related("category").all()
    if category_slug:
        qs = qs.filter(category__slug=category_slug)
    return qs


def create_product(data, files=None):
    """Service: creates and returns a new Product.
    Expects 'category' as a category id (int) if provided."""
    category = None
    category_id = data.get("category")
    if category_id:
        category = get_category_by_id(category_id)

    product = Product(
        name=data.get("name"),
        category=category,
        price=data.get("price"),
        sku=data.get("sku", ""),
        stock_quantity=data.get("stock_quantity", 0),
        description=data.get("description", ""),
    )
    if files and "image" in files:
        product.image = files["image"]
    product.save()
    return product


def update_product(product_id, data, files=None):
    """Service: updates an existing Product and returns it.
    Expects 'category' as a category id (int) if provided."""
    product = Product.objects.get(id=product_id)

    if "category" in data:
        category_id = data.get("category")
        product.category = get_category_by_id(category_id) if category_id else None

    for field in ["name", "price", "sku", "stock_quantity", "description"]:
        if field in data:
            setattr(product, field, data[field])

    if files and "image" in files:
        product.image = files["image"]
    product.save()
    return product


def delete_product(product_id):
    """Service: deletes a Product by id."""
    Product.objects.get(id=product_id).delete()
