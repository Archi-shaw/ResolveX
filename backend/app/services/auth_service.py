from django.contrib.auth import tokens
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.db import transaction
from ninja.errors import HttpError
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.core.mail import send_mail
from app.models.organization import Organisation, Role, OrgUser
from django.conf import settings
from google.oauth2 import id_token
from google.auth.transport import requests as google_requests
   
class AuthService:
    @staticmethod
    def generate_tokens(user):
        refresh = RefreshToken.for_user(user)
        return {
            "access": str(refresh.access_token),
            "refresh": str(refresh),
        }

    @staticmethod
    def get_or_create_default_roles():
        admin, _ = Role.objects.get_or_create(
            slug="ADMIN",
            defaults={"name": "Admin", "level": 4}
        )

        manager, _ = Role.objects.get_or_create(
            slug="MANAGER",
            defaults={"name": "Manager", "level": 3}
        )

        agent, _ = Role.objects.get_or_create(
            slug="AGENT",
            defaults={"name": "Agent", "level": 2}
        )

        user, _ = Role.objects.get_or_create(
            slug="USER",
            defaults={"name": "User", "level": 1}
        )

        return {
            "ADMIN": admin,
            "MANAGER": manager,
            "AGENT": agent,
            "USER": user,
        }

    @staticmethod
    @transaction.atomic
    def create_organisation(payload):
        if User.objects.filter(email=payload.personal_email).exists():
            raise HttpError(400, "Email already exists")

        if Organisation.objects.filter(slug=payload.org_slug).exists():
            raise HttpError(400, "Organisation slug already exists")

        org = Organisation.objects.create(
            name=payload.org_name,
            slug=payload.org_slug,
            team_size=payload.team_size,
        )

        roles = AuthService.get_or_create_default_roles()

        user = User.objects.create_user(
            username=payload.personal_email,
            email=payload.personal_email,
            password=payload.password,
            first_name=payload.full_name,
        )

        org_user = OrgUser.objects.create(
            user=user,
            org=org,
            role=roles["ADMIN"],
        )

        tokens = AuthService.generate_tokens(user)

        return {
            "success": True,
            "message": "Organisation created successfully",
            "res": {
                "access": tokens["access"],
                "refresh": tokens["refresh"],
                "role": org_user.role.slug if org_user.role else None,
                "email": user.email,
                "org_slug": org.slug,
            },
        }

    @staticmethod
    @transaction.atomic
    def signup_user(payload):
        if User.objects.filter(email=payload.email).exists():
            raise HttpError(400, "Email already exists")

        org = Organisation.objects.filter(slug=payload.org_slug).first()

        if not org:
            raise HttpError(404, "Organisation not found")

        roles = AuthService.get_or_create_default_roles()

        user = User.objects.create_user(
            username=payload.email,
            email=payload.email,
            password=payload.password,
            first_name=payload.full_name,
        )

        org_user = OrgUser.objects.create(
            user=user,
            org=org,
            role=roles["USER"],
        )

        tokens = AuthService.generate_tokens(user)

        return {
            "success": True,
            "message": "User registered successfully",
            "res": {
                "access": tokens["access"],
                "refresh": tokens["refresh"],
                "role": org_user.role.slug if org_user.role else None,
                "email": user.email,
                "org_slug": org.slug,
            },
        }

    @staticmethod
    def login(payload):
        user = authenticate(
            username=payload.email,
            password=payload.password
        )

        if not user:
            raise HttpError(401, "Invalid email or password")

        org_user = OrgUser.objects.select_related("org", "role").filter(user=user).first()

        if not org_user:
            raise HttpError(403, "User is not attached to any organisation")

        tokens = AuthService.generate_tokens(user)

        return {
            "success": True,
            "message": "Login successful",
            "res": {
                "access": tokens["access"],
                "refresh": tokens["refresh"],
                "role": org_user.role.slug if org_user.role else None,
                "email": user.email,
                "org_slug": org_user.org.slug,
            },
        }
    
    @staticmethod
    def forgot_password(payload):
       user = User.objects.filter(email=payload.email).first()

       if not user:
        return {"success": True, "message": "If email exists, reset link sent"}

       uid = urlsafe_base64_encode(force_bytes(user.pk))
       token = PasswordResetTokenGenerator().make_token(user)

       reset_link = f"http://localhost:3000/reset-password?uid={uid}&token={token}"

       send_mail(
        "Reset your ResolveX password",
        f"Click here to reset password: {reset_link}",
        "noreply@resolvex.com",
        [user.email],
        fail_silently=False,
        )

       return {"success": True, "message": "Reset link sent"}

    @staticmethod
    def reset_password(payload):
        try:
           uid = force_str(urlsafe_base64_decode(payload.uid))
           user = User.objects.get(pk=uid)
        except Exception:
            raise HttpError(400, "Invalid reset link")

        valid = PasswordResetTokenGenerator().check_token(user, payload.token)

        if not valid:
            raise HttpError(400, "Invalid or expired token")

        user.set_password(payload.password)
        user.save()

        return {"success": True, "message": "Password reset successful"}
    

    @staticmethod
    def google_auth(payload):
       try:
            info = id_token.verify_oauth2_token(
            payload.credential,
            google_requests.Request(),
            settings.GOOGLE_CLIENT_ID,
            )
       except Exception:
          raise HttpError(401, "Invalid Google token")

       email = info.get("email")

       if not email:
          raise HttpError(400, "Google email not found")

       user = User.objects.filter(email=email).first()

       if not user:
          raise HttpError(403, "This email is not registered. Please sign up first.")

       org_user = OrgUser.objects.select_related("org", "role").filter(user=user).first()

       if not org_user:
          raise HttpError(403, "User is not attached to any organisation")

       tokens = AuthService.generate_tokens(user)

       return {
        "success": True,
        "message": "Google login successful",
        "res": {
            "access": tokens["access"],
            "refresh": tokens["refresh"],
            "role": org_user.role.slug if org_user.role else None,
            "email": user.email,
            "org_slug": org_user.org.slug,
        },
    }