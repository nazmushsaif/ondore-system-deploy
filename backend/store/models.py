"""
Models mirror the tables created by database/ondore_database.sql exactly.
`managed = False` means Django will NOT try to create/alter these tables —
run the SQL file yourself in MySQL Workbench first, then these models just
read and write the rows that are already there.
"""

from django.db import models


class Category(models.Model):
    category_id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=60, unique=True)
    display_name = models.CharField(max_length=80)
    image = models.CharField(max_length=255, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = "categories"

    def __str__(self):
        return self.name


class Product(models.Model):
    product_id = models.AutoField(primary_key=True)
    product_slug = models.CharField(max_length=60, unique=True)
    name = models.CharField(max_length=150)
    category = models.ForeignKey(Category, db_column="category_id", on_delete=models.PROTECT, related_name="products")
    price = models.DecimalField(max_digits=10, decimal_places=2)
    old_price = models.DecimalField(max_digits=10, decimal_places=2, blank=True, null=True)
    image = models.CharField(max_length=255, blank=True, null=True)
    rating = models.DecimalField(max_digits=2, decimal_places=1, default=0)
    description = models.TextField(blank=True, null=True)
    stock_quantity = models.IntegerField(default=100)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = "products"

    def __str__(self):
        return self.name


class User(models.Model):
    user_id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=120)
    email = models.EmailField(max_length=150, unique=True)
    phone = models.CharField(max_length=30, blank=True, null=True)
    password_hash = models.CharField(max_length=255)
    role = models.CharField(max_length=20, default="customer")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = "users"

    def __str__(self):
        return self.email


class Address(models.Model):
    address_id = models.AutoField(primary_key=True)
    user = models.ForeignKey(User, db_column="user_id", on_delete=models.CASCADE, related_name="addresses")
    label = models.CharField(max_length=40, default="Home")
    full_name = models.CharField(max_length=120)
    phone = models.CharField(max_length=30)
    address_line = models.CharField(max_length=255)
    district = models.CharField(max_length=80)
    note = models.CharField(max_length=255, blank=True, null=True)
    is_default = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = "addresses"


class Cart(models.Model):
    cart_id = models.AutoField(primary_key=True)
    user = models.ForeignKey(User, db_column="user_id", on_delete=models.CASCADE, related_name="carts", blank=True, null=True)
    session_token = models.CharField(max_length=100, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = "carts"


class CartItem(models.Model):
    cart_item_id = models.AutoField(primary_key=True)
    cart = models.ForeignKey(Cart, db_column="cart_id", on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, db_column="product_id", on_delete=models.CASCADE)
    quantity = models.IntegerField(default=1)
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = "cart_items"
        unique_together = (("cart", "product"),)


class Wishlist(models.Model):
    wishlist_id = models.AutoField(primary_key=True)
    user = models.ForeignKey(User, db_column="user_id", on_delete=models.CASCADE, related_name="wishlist_items")
    product = models.ForeignKey(Product, db_column="product_id", on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = "wishlists"
        unique_together = (("user", "product"),)


class Order(models.Model):
    order_id = models.AutoField(primary_key=True)
    order_reference = models.CharField(max_length=30, unique=True)
    user = models.ForeignKey(User, db_column="user_id", on_delete=models.SET_NULL, related_name="orders", blank=True, null=True)
    full_name = models.CharField(max_length=120)
    phone = models.CharField(max_length=30)
    email = models.EmailField(max_length=150, blank=True, null=True)
    address_line = models.CharField(max_length=255)
    district = models.CharField(max_length=80)
    delivery_note = models.CharField(max_length=255, blank=True, null=True)
    payment_method = models.CharField(max_length=30, default="cash_on_delivery")
    order_status = models.CharField(max_length=20, default="pending")
    subtotal = models.DecimalField(max_digits=10, decimal_places=2)
    delivery_fee = models.DecimalField(max_digits=10, decimal_places=2, default=80)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        managed = False
        db_table = "orders"


class OrderItem(models.Model):
    order_item_id = models.AutoField(primary_key=True)
    order = models.ForeignKey(Order, db_column="order_id", on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, db_column="product_id", on_delete=models.SET_NULL, blank=True, null=True)
    product_name_snap = models.CharField(max_length=150)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    quantity = models.IntegerField()
    line_total = models.DecimalField(max_digits=10, decimal_places=2)

    class Meta:
        managed = False
        db_table = "order_items"


class CustomSourcingRequest(models.Model):
    request_id = models.AutoField(primary_key=True)
    user = models.ForeignKey(User, db_column="user_id", on_delete=models.SET_NULL, blank=True, null=True)
    full_name = models.CharField(max_length=120)
    phone = models.CharField(max_length=30)
    product_query = models.CharField(max_length=255)
    reference_link = models.CharField(max_length=255, blank=True, null=True)
    notes = models.TextField()
    status = models.CharField(max_length=20, default="new")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = "custom_sourcing_requests"


class ContactMessage(models.Model):
    message_id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=120)
    phone = models.CharField(max_length=30)
    email = models.EmailField(max_length=150)
    message = models.TextField()
    status = models.CharField(max_length=20, default="new")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = "contact_messages"


class NewsletterSubscriber(models.Model):
    subscriber_id = models.AutoField(primary_key=True)
    email = models.EmailField(max_length=150, unique=True)
    subscribed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = "newsletter_subscribers"


class ProductReview(models.Model):
    review_id = models.AutoField(primary_key=True)
    product = models.ForeignKey(Product, db_column="product_id", on_delete=models.CASCADE, related_name="reviews")
    user = models.ForeignKey(User, db_column="user_id", on_delete=models.SET_NULL, blank=True, null=True)
    rating = models.SmallIntegerField()
    comment = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = False
        db_table = "product_reviews"
