from django.db import models


class SiteSettings(models.Model):
    """Single-row settings store for the platform.

    Only one row should ever exist; it is created lazily on first access via
    get_site_settings() in services. Enforces singleton via validate_constraint.
    """

    # Store profile
    store_name = models.CharField(max_length=255, default="NovaCart")
    store_tagline = models.CharField(max_length=255, blank=True, default="")
    currency = models.CharField(max_length=10, default="USD")
    support_email = models.EmailField(blank=True, default="")
    support_phone = models.CharField(max_length=20, blank=True, default="")

    # Inventory defaults
    default_reorder_level = models.PositiveIntegerField(default=0)
    low_stock_alert_enabled = models.BooleanField(default=True)

    # Order behaviour
    auto_deduct_stock = models.BooleanField(default=True)

    # Catalog display
    products_per_page = models.PositiveIntegerField(default=12)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Site Settings"
        verbose_name_plural = "Site Settings"
        constraints = [
            models.UniqueConstraint(fields=["id"], name="site_settings_singleton")
        ]

    def __str__(self):
        return f"SiteSettings ({self.store_name})"
