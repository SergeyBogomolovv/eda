from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    help = "Grant admin role and staff access to a user by email."

    def add_arguments(self, parser):
        parser.add_argument("email", help="User email")
        parser.add_argument(
            "--superuser",
            action="store_true",
            help="Also grant superuser permissions for Django admin.",
        )

    def handle(self, *args, **options):
        User = get_user_model()
        email = options["email"]

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist as exc:
            raise CommandError(f"User with email {email!r} was not found.") from exc

        user.role = User.Role.ADMIN
        user.is_staff = True
        if options["superuser"]:
            user.is_superuser = True
        user.save(update_fields=["role", "is_staff", "is_superuser"])

        scope = "admin and superuser" if user.is_superuser else "admin"
        self.stdout.write(self.style.SUCCESS(f"{user.email} is now {scope}."))
