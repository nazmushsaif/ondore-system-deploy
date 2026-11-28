from getpass import getpass

from django.contrib.auth.hashers import make_password
from django.core.management.base import BaseCommand, CommandError

from store.models import User


class Command(BaseCommand):
    help = "Create or promote an administrator for the Ondore business dashboard."

    def add_arguments(self, parser):
        parser.add_argument("--name", help="Administrator name")
        parser.add_argument("--email", help="Administrator email")
        parser.add_argument("--phone", default="", help="Optional phone number")

    def handle(self, *args, **options):
        name = options["name"] or input("Full name: ").strip()
        email = (options["email"] or input("Email: ")).strip().lower()
        if not name or not email:
            raise CommandError("Name and email are required.")
        password = getpass("Password (minimum 6 characters): ")
        confirm = getpass("Confirm password: ")
        if len(password) < 6:
            raise CommandError("Password must contain at least 6 characters.")
        if password != confirm:
            raise CommandError("Passwords do not match.")
        user, created = User.objects.get_or_create(
            email=email,
            defaults={"name": name, "phone": options["phone"], "password_hash": make_password(password), "role": "admin"},
        )
        if not created:
            user.name = name
            user.phone = options["phone"] or user.phone
            user.password_hash = make_password(password)
            user.role = "admin"
            user.save(update_fields=["name", "phone", "password_hash", "role"])
        self.stdout.write(self.style.SUCCESS(f"Administrator ready: {email}"))
