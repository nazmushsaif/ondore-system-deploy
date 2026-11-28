from django.urls import path

from . import views


urlpatterns = [
    path("categories/", views.category_list),
    path("products/", views.product_list),
    path("products/<str:slug>/", views.product_detail),
    path("auth/register/", views.register),
    path("auth/login/", views.login),
    path("cart/", views.cart_view),
    path("cart/<int:item_id>/", views.cart_item_view),
    path("wishlist/", views.wishlist_view),
    path("orders/", views.order_view),
    path("sourcing-requests/", views.sourcing_request),
    path("contact-messages/", views.contact_message),
    path("newsletter/", views.newsletter_subscribe),
    path("admin/login/", views.admin_login),
    path("admin/dashboard/", views.admin_dashboard),
    path("admin/products/", views.admin_products),
    path("admin/products/<int:product_id>/", views.admin_product_detail),
    path("admin/categories/", views.admin_categories),
    path("admin/categories/<int:category_id>/", views.admin_category_detail),
    path("admin/orders/", views.admin_orders),
    path("admin/orders/<int:order_id>/", views.admin_order_detail),
]
