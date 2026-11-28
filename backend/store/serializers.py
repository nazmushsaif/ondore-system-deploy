from django.utils.text import slugify
from rest_framework import serializers

from .models import (
    Category, Product, User, CartItem, Wishlist, Order, OrderItem,
    CustomSourcingRequest, ContactMessage, NewsletterSubscriber,
)


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["category_id", "name", "display_name", "image"]


class ProductSerializer(serializers.ModelSerializer):
    category = serializers.CharField(source="category.name", read_only=True)
    category_id = serializers.IntegerField(source="category.category_id", read_only=True)

    class Meta:
        model = Product
        fields = [
            "product_id", "product_slug", "name", "category", "category_id",
            "price", "old_price", "image", "rating", "description",
            "stock_quantity", "is_active", "created_at", "updated_at",
        ]


class AdminProductSerializer(serializers.ModelSerializer):
    """Editable version of a product used only by the protected admin API."""

    category = serializers.CharField(source="category.name", read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        source="category", queryset=Category.objects.all(), write_only=True
    )

    class Meta:
        model = Product
        fields = [
            "product_id", "product_slug", "name", "category", "category_id",
            "price", "old_price", "image", "rating", "description",
            "stock_quantity", "is_active", "created_at", "updated_at",
        ]
        read_only_fields = ["product_id", "created_at", "updated_at"]

    def validate_product_slug(self, value):
        value = slugify(value)
        if not value:
            raise serializers.ValidationError("Use a product name or URL-safe slug.")
        return value[:60]

    def validate_stock_quantity(self, value):
        if value < 0:
            raise serializers.ValidationError("Stock cannot be negative.")
        return value


class UserPublicSerializer(serializers.ModelSerializer):
    """Never expose password_hash to the frontend."""

    class Meta:
        model = User
        fields = ["user_id", "name", "email", "phone", "role"]


class RegisterSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=120)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=30, required=False, allow_blank=True)
    password = serializers.CharField(write_only=True, min_length=6)


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)


class CartItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)

    class Meta:
        model = CartItem
        fields = ["cart_item_id", "product", "quantity"]


class WishlistSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)

    class Meta:
        model = Wishlist
        fields = ["wishlist_id", "product"]


class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ["product_name_snap", "unit_price", "quantity", "line_total"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            "order_id", "order_reference", "full_name", "phone", "email",
            "address_line", "district", "delivery_note", "payment_method",
            "order_status", "subtotal", "delivery_fee", "total_amount",
            "created_at", "updated_at", "items",
        ]


class OrderStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Order
        fields = ["order_status"]

    def validate_order_status(self, value):
        allowed = {"pending", "confirmed", "processing", "shipped", "delivered", "cancelled"}
        if value not in allowed:
            raise serializers.ValidationError("Choose a valid order status.")
        return value


class CustomSourcingRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomSourcingRequest
        fields = ["request_id", "full_name", "phone", "product_query", "reference_link", "notes"]


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ["message_id", "name", "phone", "email", "message"]


class NewsletterSerializer(serializers.ModelSerializer):
    class Meta:
        model = NewsletterSubscriber
        fields = ["email"]
