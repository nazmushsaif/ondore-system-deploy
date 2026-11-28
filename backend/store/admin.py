from django.contrib import admin

from .models import (
    Address, Cart, CartItem, Category, ContactMessage, CustomSourcingRequest,
    NewsletterSubscriber, Order, OrderItem, Product, ProductReview, User, Wishlist,
)


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("name", "category", "price", "stock_quantity", "is_active", "updated_at")
    list_filter = ("category", "is_active")
    search_fields = ("name", "product_slug")
    prepopulated_fields = {"product_slug": ("name",)}


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("display_name", "name", "created_at")
    search_fields = ("name", "display_name")


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("order_reference", "full_name", "phone", "total_amount", "order_status", "created_at")
    list_filter = ("order_status", "payment_method")
    search_fields = ("order_reference", "full_name", "phone", "email")
    readonly_fields = ("order_reference", "subtotal", "delivery_fee", "total_amount", "created_at", "updated_at")


@admin.register(User)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "phone", "role", "created_at")
    list_filter = ("role",)
    search_fields = ("name", "email", "phone")
    exclude = ("password_hash",)


for model in (Address, Cart, CartItem, Wishlist, OrderItem, CustomSourcingRequest, ContactMessage, NewsletterSubscriber, ProductReview):
    admin.site.register(model)
