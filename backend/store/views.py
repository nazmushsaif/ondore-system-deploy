"""Public shop APIs and protected tools used by the Ondore business dashboard."""

from decimal import Decimal
from functools import wraps
import secrets

from django.contrib.auth.hashers import check_password, make_password
from django.core import signing
from django.db import transaction
from django.db.models import Count, Sum
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from .models import (
    Cart, CartItem, Category, ContactMessage, CustomSourcingRequest,
    NewsletterSubscriber, Order, OrderItem, Product, User, Wishlist,
)
from .serializers import (
    AdminProductSerializer, CartItemSerializer, CategorySerializer,
    ContactMessageSerializer, CustomSourcingRequestSerializer, LoginSerializer,
    NewsletterSerializer, OrderSerializer, OrderStatusSerializer, ProductSerializer,
    RegisterSerializer, UserPublicSerializer, WishlistSerializer,
)


DELIVERY_FEE = Decimal("80.00")
ADMIN_TOKEN_SALT = "ondore.business-dashboard"
ADMIN_TOKEN_MAX_AGE = 60 * 60 * 8
CUSTOMER_TOKEN_SALT = "ondore.customer-session"
CUSTOMER_TOKEN_MAX_AGE = 60 * 60 * 24 * 14


def _admin_from_request(request):
    """Return a current admin from a short-lived signed bearer token, if valid."""
    header = request.headers.get("Authorization", "")
    if not header.startswith("Bearer "):
        return None
    token = header.removeprefix("Bearer ").strip()
    try:
        user_id = signing.TimestampSigner(salt=ADMIN_TOKEN_SALT).unsign(
            token, max_age=ADMIN_TOKEN_MAX_AGE
        )
    except signing.BadSignature:
        return None
    return User.objects.filter(user_id=user_id, role="admin").first()


def _customer_from_request(request):
    """Return the signed-in customer from a signed browser session, if present."""
    header = request.headers.get("Authorization", "")
    if not header.startswith("Bearer "):
        return None
    token = header.removeprefix("Bearer ").strip()
    try:
        user_id = signing.TimestampSigner(salt=CUSTOMER_TOKEN_SALT).unsign(
            token, max_age=CUSTOMER_TOKEN_MAX_AGE
        )
    except signing.BadSignature:
        return None
    return User.objects.filter(user_id=user_id).first()


def _customer_session(user):
    return {
        "user": UserPublicSerializer(user).data,
        "token": signing.TimestampSigner(salt=CUSTOMER_TOKEN_SALT).sign(str(user.user_id)),
        "expires_in": CUSTOMER_TOKEN_MAX_AGE,
    }


def admin_required(view):
    @wraps(view)
    def wrapped(request, *args, **kwargs):
        admin_user = _admin_from_request(request)
        if not admin_user:
            return Response(
                {"detail": "An administrator sign-in is required."},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        request.admin_user = admin_user
        return view(request, *args, **kwargs)

    return wrapped


def customer_required(view):
    @wraps(view)
    def wrapped(request, *args, **kwargs):
        customer = _customer_from_request(request)
        if not customer:
            return Response(
                {"detail": "Please sign in to access this account information."},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        request.customer = customer
        return view(request, *args, **kwargs)

    return wrapped


def _cart_for_user(user_id):
    return Cart.objects.get_or_create(user_id=user_id)[0]


def _order_reference():
    while True:
        reference = f"ON-{secrets.randbelow(900000) + 100000}"
        if not Order.objects.filter(order_reference=reference).exists():
            return reference


def _normalise_checkout_items(items):
    requested = {}
    for item in items or []:
        slug = str(item.get("product_slug", "")).strip()
        try:
            quantity = int(item.get("quantity", 0))
        except (TypeError, ValueError):
            quantity = 0
        if not slug or quantity < 1 or quantity > 99:
            raise ValueError("Each order item needs a valid product and quantity (1-99).")
        requested[slug] = requested.get(slug, 0) + quantity
    if not requested:
        raise ValueError("Your cart is empty.")
    return requested


# Public catalogue
@api_view(["GET"])
def category_list(request):
    categories = Category.objects.all().order_by("display_name")
    return Response(CategorySerializer(categories, many=True).data)


@api_view(["GET"])
def product_list(request):
    products = Product.objects.filter(is_active=True).select_related("category")
    category = request.query_params.get("category")
    search = request.query_params.get("search")
    if category and category != "All":
        products = products.filter(category__name=category)
    if search:
        products = products.filter(name__icontains=search)
    return Response(ProductSerializer(products.order_by("-created_at"), many=True).data)


@api_view(["GET"])
def product_detail(request, slug):
    product = get_object_or_404(
        Product.objects.select_related("category"), product_slug=slug, is_active=True
    )
    return Response(ProductSerializer(product).data)


# Customer account and cart
@api_view(["POST"])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    if User.objects.filter(email=data["email"]).exists():
        return Response({"detail": "An account with this email already exists."}, status=status.HTTP_400_BAD_REQUEST)
    user = User.objects.create(
        name=data["name"], email=data["email"], phone=data.get("phone", ""),
        password_hash=make_password(data["password"]), role="customer",
    )
    return Response(_customer_session(user), status=status.HTTP_201_CREATED)


@api_view(["POST"])
def login(request):
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    try:
        user = User.objects.get(email=serializer.validated_data["email"])
    except User.DoesNotExist:
        return Response({"detail": "Invalid email or password."}, status=status.HTTP_401_UNAUTHORIZED)
    if not check_password(serializer.validated_data["password"], user.password_hash):
        return Response({"detail": "Invalid email or password."}, status=status.HTTP_401_UNAUTHORIZED)
    return Response(_customer_session(user))


@api_view(["GET", "POST"])
@customer_required
def cart_view(request):
    cart = _cart_for_user(request.customer.user_id)
    if request.method == "POST":
        product = get_object_or_404(Product, product_slug=request.data.get("product_slug"), is_active=True)
        item, created = CartItem.objects.get_or_create(cart=cart, product=product, defaults={"quantity": 1})
        if not created:
            item.quantity += 1
            item.save(update_fields=["quantity"])
    items = CartItem.objects.filter(cart=cart).select_related("product", "product__category")
    return Response(CartItemSerializer(items, many=True).data)


@api_view(["PATCH", "DELETE"])
@customer_required
def cart_item_view(request, item_id):
    item = get_object_or_404(CartItem, cart_item_id=item_id, cart__user=request.customer)
    if request.method == "DELETE":
        item.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    try:
        quantity = int(request.data.get("quantity", item.quantity))
    except (TypeError, ValueError):
        return Response({"detail": "Quantity must be a number."}, status=status.HTTP_400_BAD_REQUEST)
    if quantity <= 0:
        item.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    item.quantity = quantity
    item.save(update_fields=["quantity"])
    return Response(CartItemSerializer(item).data)


@api_view(["GET", "POST"])
@customer_required
def wishlist_view(request):
    user_id = request.customer.user_id
    if request.method == "POST":
        product = get_object_or_404(Product, product_slug=request.data.get("product_slug"), is_active=True)
        existing = Wishlist.objects.filter(user_id=user_id, product=product).first()
        if existing:
            existing.delete()
        else:
            Wishlist.objects.create(user_id=user_id, product=product)
    items = Wishlist.objects.filter(user_id=user_id).select_related("product", "product__category")
    return Response(WishlistSerializer(items, many=True).data)


# Browser cart is included in the request so guest checkout works.
@api_view(["GET", "POST"])
def order_view(request):
    if request.method == "GET":
        customer = _customer_from_request(request)
        if not customer:
            return Response({"detail": "Please sign in to view your order history."}, status=status.HTTP_401_UNAUTHORIZED)
        orders = Order.objects.filter(user=customer).prefetch_related("items").order_by("-created_at")
        return Response(OrderSerializer(orders, many=True).data)

    payload = request.data
    required = {"name": "full name", "phone": "phone", "address": "address", "district": "district"}
    missing = [label for field, label in required.items() if not str(payload.get(field, "")).strip()]
    if missing:
        return Response({"detail": f"Please provide your {', '.join(missing)}."}, status=status.HTTP_400_BAD_REQUEST)
    customer = _customer_from_request(request)
    user_id = customer.user_id if customer else None
    try:
        requested = _normalise_checkout_items(payload.get("items", []))
    except ValueError as error:
        return Response({"detail": str(error)}, status=status.HTTP_400_BAD_REQUEST)
    payment_method = payload.get("payment_method", "cash_on_delivery")
    if payment_method not in {"cash_on_delivery", "mobile_payment"}:
        return Response({"detail": "Choose a valid payment method."}, status=status.HTTP_400_BAD_REQUEST)

    with transaction.atomic():
        products = {
            product.product_slug: product
            for product in Product.objects.select_for_update().filter(product_slug__in=requested, is_active=True)
        }
        if set(products) != set(requested):
            return Response({"detail": "One or more products are no longer available."}, status=status.HTTP_400_BAD_REQUEST)
        unavailable = [product.name for slug, product in products.items() if product.stock_quantity < requested[slug]]
        if unavailable:
            return Response({"detail": f"Not enough stock for: {', '.join(unavailable)}."}, status=status.HTTP_400_BAD_REQUEST)
        subtotal = sum((product.price * requested[slug] for slug, product in products.items()), Decimal("0.00"))
        order = Order.objects.create(
            order_reference=_order_reference(), user_id=user_id,
            full_name=payload["name"].strip(), phone=payload["phone"].strip(),
            email=str(payload.get("email", "")).strip(), address_line=payload["address"].strip(),
            district=payload["district"].strip(), delivery_note=str(payload.get("note", "")).strip(),
            payment_method=payment_method, subtotal=subtotal, delivery_fee=DELIVERY_FEE,
            total_amount=subtotal + DELIVERY_FEE,
        )
        for slug, product in products.items():
            quantity = requested[slug]
            OrderItem.objects.create(
                order=order, product=product, product_name_snap=product.name,
                unit_price=product.price, quantity=quantity, line_total=product.price * quantity,
            )
            product.stock_quantity -= quantity
            product.save(update_fields=["stock_quantity"])
        if user_id:
            CartItem.objects.filter(cart__user_id=user_id).delete()
    return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


@api_view(["POST"])
def sourcing_request(request):
    serializer = CustomSourcingRequestSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    customer = _customer_from_request(request)
    serializer.save(user_id=customer.user_id if customer else None)
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(["POST"])
def contact_message(request):
    serializer = ContactMessageSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(["POST"])
def newsletter_subscribe(request):
    serializer = NewsletterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    NewsletterSubscriber.objects.get_or_create(email=serializer.validated_data["email"])
    return Response({"detail": "Subscribed."}, status=status.HTTP_201_CREATED)


# Business dashboard: every route below checks a signed admin bearer token.
@api_view(["POST"])
def admin_login(request):
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    try:
        admin_user = User.objects.get(email=serializer.validated_data["email"], role="admin")
    except User.DoesNotExist:
        return Response({"detail": "Invalid administrator email or password."}, status=status.HTTP_401_UNAUTHORIZED)
    if not check_password(serializer.validated_data["password"], admin_user.password_hash):
        return Response({"detail": "Invalid administrator email or password."}, status=status.HTTP_401_UNAUTHORIZED)
    token = signing.TimestampSigner(salt=ADMIN_TOKEN_SALT).sign(str(admin_user.user_id))
    return Response({"token": token, "user": UserPublicSerializer(admin_user).data, "expires_in": ADMIN_TOKEN_MAX_AGE})


@api_view(["GET"])
@admin_required
def admin_dashboard(request):
    order_totals = Order.objects.exclude(order_status="cancelled").aggregate(revenue=Sum("total_amount"))
    recent_orders = Order.objects.prefetch_related("items").order_by("-created_at")[:6]
    low_stock = Product.objects.filter(is_active=True, stock_quantity__lte=5).select_related("category").order_by("stock_quantity")[:8]
    return Response({
        "summary": {
            "products": Product.objects.filter(is_active=True).count(),
            "orders": Order.objects.count(),
            "pending_orders": Order.objects.filter(order_status="pending").count(),
            "revenue": order_totals["revenue"] or Decimal("0.00"),
        },
        "recent_orders": OrderSerializer(recent_orders, many=True).data,
        "low_stock": ProductSerializer(low_stock, many=True).data,
    })


@api_view(["GET", "POST"])
@admin_required
def admin_products(request):
    if request.method == "GET":
        products = Product.objects.select_related("category").order_by("-created_at")
        return Response(ProductSerializer(products, many=True).data)
    serializer = AdminProductSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    product = serializer.save()
    return Response(ProductSerializer(product).data, status=status.HTTP_201_CREATED)


@api_view(["PATCH", "DELETE"])
@admin_required
def admin_product_detail(request, product_id):
    product = get_object_or_404(Product, product_id=product_id)
    if request.method == "DELETE":
        product.is_active = False
        product.save(update_fields=["is_active"])
        return Response({"detail": "Product removed from the shop. It remains in order history."})
    serializer = AdminProductSerializer(product, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    product = serializer.save()
    return Response(ProductSerializer(product).data)


@api_view(["GET", "POST"])
@admin_required
def admin_categories(request):
    if request.method == "GET":
        categories = Category.objects.annotate(product_count=Count("products")).order_by("display_name")
        data = CategorySerializer(categories, many=True).data
        for entry, category in zip(data, categories):
            entry["product_count"] = category.product_count
        return Response(data)
    serializer = CategorySerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    return Response(CategorySerializer(serializer.save()).data, status=status.HTTP_201_CREATED)


@api_view(["PATCH", "DELETE"])
@admin_required
def admin_category_detail(request, category_id):
    category = get_object_or_404(Category, category_id=category_id)
    if request.method == "DELETE":
        if category.products.exists():
            return Response({"detail": "Move or remove its products before deleting this category."}, status=status.HTTP_400_BAD_REQUEST)
        category.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    serializer = CategorySerializer(category, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    return Response(CategorySerializer(serializer.save()).data)


@api_view(["GET"])
@admin_required
def admin_orders(request):
    orders = Order.objects.prefetch_related("items").order_by("-created_at")
    return Response(OrderSerializer(orders, many=True).data)


@api_view(["PATCH"])
@admin_required
def admin_order_detail(request, order_id):
    order = get_object_or_404(Order, order_id=order_id)
    serializer = OrderStatusSerializer(order, data=request.data, partial=True)
    serializer.is_valid(raise_exception=True)
    return Response(OrderSerializer(serializer.save()).data)
