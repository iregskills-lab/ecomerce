from django.urls import path
from . import views

urlpatterns = [
    path("analytics/overview/", views.analytics_overview, name="analytics-overview"),
    path("analytics/trend/", views.analytics_trend, name="analytics-trend"),
    path("analytics/status-mix/", views.analytics_status_mix, name="analytics-status-mix"),
    path("analytics/categories/", views.analytics_categories, name="analytics-categories"),
    path("analytics/customers/", views.analytics_customers, name="analytics-customers"),
]
