from .models import SiteSettings


def get_site_settings():
    """Service: return the single SiteSettings row, creating it if absent.
    Used by settings_retrieve/update views and order integration."""
    settings, _ = SiteSettings.objects.get_or_create(pk=1)
    return settings


def update_site_settings(data):
    """Service: update allowed fields on the singleton settings and return it.
    Used by settings_update view."""
    settings = get_site_settings()
    fields = [
        "store_name",
        "store_tagline",
        "currency",
        "support_email",
        "support_phone",
        "default_reorder_level",
        "low_stock_alert_enabled",
        "auto_deduct_stock",
        "products_per_page",
    ]
    for field in fields:
        if field in data:
            setattr(settings, field, data[field])
    settings.save()
    return settings


def settings_data(settings):
    return {
        "store_name": settings.store_name,
        "store_tagline": settings.store_tagline,
        "currency": settings.currency,
        "support_email": settings.support_email,
        "support_phone": settings.support_phone,
        "default_reorder_level": settings.default_reorder_level,
        "low_stock_alert_enabled": settings.low_stock_alert_enabled,
        "auto_deduct_stock": settings.auto_deduct_stock,
        "products_per_page": settings.products_per_page,
        "updated_at": settings.updated_at.isoformat(),
    }
