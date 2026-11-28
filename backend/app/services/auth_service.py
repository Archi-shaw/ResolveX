import logging
import re

from django.conf import settings
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.core.exceptions import ValidationError as DjangoValidationError
from django.core.mail import send_mail
from django.db import transaction
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.tokens import RefreshToken

from app.core.auth import build_context
from app.core.constants import ROLE_LEVELS, ROLE_NAMES, ROLE_USER, ROLE_ADMIN
from app.core.exceptions import Conflict, NotAuthenticated, NotFound, PermissionDenied, ValidationFailed
from app.core.permissions import permissions_for
from app.models import Notification, Organisation, OrgUser, Role
from app.services import audit_service, notification_service

logger = logging.getLogger("resolvex.auth")

SLUG_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def normalize_email(email):
    email = (email or "").strip().lower()
    if not EMAIL_RE.match(email):
        raise ValidationFailed("Enter a valid email address")
    return email


def check_password_strength(password, user=None):
    try:
        validate_password(password, user=user)
    except DjangoValidationError as exc:
        raise ValidationFailed(" ".join(exc.messages))


def me_payload(ctx):
    memberships = (
        OrgUser.objects.select_related("org", "role")
        .filter(user=ctx.user, is_active=True)
        .order_by("id")
    )
    return {
        "user": {
            "id": ctx.user.pk,
            "email": ctx.user.email,
            "name": ctx.user.get_full_name() or ctx.user.first_name or ctx.user.email,
            "first_name": ctx.user.first_name,
            "last_name": ctx.user.last_name,
            "date_joined": ctx.user.date_joined,
            "last_login": ctx.user.last_login,
        },
        "organisation": {
            "id": ctx.org.pk,
            "name": ctx.org.name,
            "slug": ctx.org.slug,
        },
        "role": ctx.role,
        "permissions": sorted(ctx.permissions),
        "memberships": [
            {"org_id": m.org_id, "org_name": m.org.name, "org_slug": m.org.slug, "role": m.role_slug}
            for m in memberships
        ],
    }


class AuthService:
    @staticmethod
    def generate_tokens(user):
        refresh = RefreshToken.for_user(user)
        return {"access": str(refresh.access_token), "refresh": str(refresh)}

    @staticmethod
    def get_or_create_default_roles():
        roles = {}
        for slug, level in ROLE_LEVELS.items():
            role, _ = Role.objects.get_or_create(slug=slug, defaults={"name": ROLE_NAMES[slug], "level": level})
            roles[slug] = role
        return roles

    @staticmethod
    def _session(user, org_slug, message):
        ctx = build_context(user, org_slug)
        return (
            {
                "success": True,
                "message": message,
                "res": {"role": ctx.role, "email": user.email, "org_slug": ctx.org.slug},
                "me": me_payload(ctx),
            },
            AuthService.generate_tokens(user),
        )

    @staticmethod
    @transaction.atomic
    def create_organisation(payload, request=None):
        email = normalize_email(payload.personal_email)
        slug = (payload.org_slug or "").strip().lower()
        name = (payload.org_name or "").strip()
        full_name = (payload.full_name or "").strip()
        if not name:
            raise ValidationFailed("Organisation name is required")
        if not full_name:
            raise ValidationFailed("Full name is required")
        if not SLUG_RE.match(slug) or len(slug) > 50:
            raise ValidationFailed("Workspace URL may only contain lowercase letters, numbers and hyphens")
        if payload.team_size is not None and payload.team_size < 1:
            raise ValidationFailed("Team size must be a positive number")
        if User.objects.filter(email__iexact=email).exists():
            raise Conflict("An account with this email already exists. Sign in instead.")
        if Organisation.objects.filter(slug=slug).exists():
            raise Conflict("This workspace URL is already taken")

        candidate = User(username=email, email=email, first_name=full_name)
        check_password_strength(payload.password, candidate)

        roles = AuthService.get_or_create_default_roles()
        user = User.objects.create_user(username=email, email=email, password=payload.password, first_name=full_name)
        org = Organisation.objects.create(name=name, slug=slug, team_size=payload.team_size, owner=user)
        OrgUser.objects.create(user=user, org=org, role=roles[ROLE_ADMIN])

        audit_service.record(
            org, user, "org.created", "organisation", org.pk,
            after={"name": org.name, "slug": org.slug, "contact_email": (payload.org_email or "").strip()},
            request=request,
        )
        return AuthService._session(user, org.slug, "Organisation created successfully")

    @staticmethod
    @transaction.atomic
    def signup_user(payload, request=None):
        email = normalize_email(payload.email)
        org = Organisation.objects.filter(slug=(payload.org_slug or "").strip().lower()).first()
        if not org:
            raise NotFound("Organisation not found")
        if not org.allow_public_signup:
            raise PermissionDenied("This organisation is invite-only. Ask an administrator for an invitation.")
        if User.objects.filter(email__iexact=email).exists():
            raise Conflict("An account with this email already exists. Sign in instead.")
        full_name = (payload.full_name or "").strip()
        if not full_name:
            raise ValidationFailed("Full name is required")

        candidate = User(username=email, email=email, first_name=full_name)
        check_password_strength(payload.password, candidate)

        roles = AuthService.get_or_create_default_roles()
        user = User.objects.create_user(username=email, email=email, password=payload.password, first_name=full_name)
        # Self-registration always grants the lowest role; staff roles are invite-only.
        OrgUser.objects.create(user=user, org=org, role=roles[ROLE_USER])

        audit_service.record(org, user, "member.joined", "member", user.pk, after={"role": ROLE_USER, "via": "signup"}, request=request)
        notification_service.notify(
            org, notification_service.staff_ids(org, ("ADMIN",)), Notification.MEMBER_JOINED,
            f"{email} joined {org.name}", "Self-registered as User", actor=user,
        )
        return AuthService._session(user, org.slug, "User registered successfully")

    @staticmethod
    def login(payload, request=None):
        email = (payload.email or "").strip().lower()
        user = authenticate(username=email, password=payload.password)
        if not user:
            existing = User.objects.filter(email__iexact=email).first()
            if existing:
                membership = OrgUser.objects.filter(user=existing, is_active=True).select_related("org").first()
                if membership:
                    audit_service.record(membership.org, existing, "auth.login_failed", "user", existing.pk, request=request)
            raise NotAuthenticated("Invalid email or password", code="invalid_credentials")

        if not OrgUser.objects.filter(user=user, is_active=True).exists():
            raise PermissionDenied("Your account is not an active member of any organisation")

        data, tokens = AuthService._session(user, None, "Login successful")
        org = Organisation.objects.get(slug=data["res"]["org_slug"])
        audit_service.record(org, user, "auth.login", "user", user.pk, request=request)
        return data, tokens

    @staticmethod
    def refresh(refresh_token):
        if not refresh_token:
            raise NotAuthenticated("No refresh token", code="token_missing")
        serializer = TokenRefreshSerializer(data={"refresh": refresh_token})
        try:
            serializer.is_valid(raise_exception=True)
        except (TokenError, InvalidToken, Exception):
            raise NotAuthenticated("Session expired. Please sign in again.", code="token_invalid")
        data = serializer.validated_data
        return {"access": data["access"], "refresh": data.get("refresh", refresh_token)}

    @staticmethod
    def logout(refresh_token, ctx=None, request=None):
        if refresh_token:
            try:
                RefreshToken(refresh_token).blacklist()
            except TokenError:
                pass
        if ctx:
            audit_service.record(ctx.org, ctx.user, "auth.logout", "user", ctx.user.pk, request=request)

    @staticmethod
    def forgot_password(payload):
        email = (payload.email or "").strip().lower()
        user = User.objects.filter(email__iexact=email, is_active=True).first()
        if user:
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = PasswordResetTokenGenerator().make_token(user)
            reset_link = f"{settings.FRONTEND_URL}/reset-password?uid={uid}&token={token}"
            try:
                send_mail(
                    "Reset your ResolveX password",
                    f"Use this link to reset your password (valid for a limited time):\n\n{reset_link}\n\n"
                    "If you did not request this, you can ignore this email.",
                    settings.DEFAULT_FROM_EMAIL,
                    [user.email],
                    fail_silently=False,
                )
            except Exception:
                logger.exception("Password reset email failed")
        # Identical response either way to avoid account enumeration.
        return {"success": True, "message": "If an account exists for this email, a reset link has been sent."}

    @staticmethod
    def reset_password(payload, request=None):
        try:
            uid = force_str(urlsafe_base64_decode(payload.uid))
            user = User.objects.get(pk=uid)
        except Exception:
            raise ValidationFailed("Invalid reset link")
        if not PasswordResetTokenGenerator().check_token(user, payload.token):
            raise ValidationFailed("This reset link is invalid or has expired")
        check_password_strength(payload.password, user)
        user.set_password(payload.password)
        user.save(update_fields=["password"])
        for membership in OrgUser.objects.filter(user=user).select_related("org"):
            audit_service.record(membership.org, user, "auth.password_reset", "user", user.pk, request=request)
        return {"success": True, "message": "Password reset successful. You can now sign in."}

    @staticmethod
    def change_password(ctx, payload, request=None):
        if not ctx.user.check_password(payload.current_password):
            raise ValidationFailed("Current password is incorrect")
        check_password_strength(payload.new_password, ctx.user)
        ctx.user.set_password(payload.new_password)
        ctx.user.save(update_fields=["password"])
        audit_service.record(ctx.org, ctx.user, "auth.password_changed", "user", ctx.user.pk, request=request)
        return {"success": True, "message": "Password updated"}

    @staticmethod
    def google_auth(payload, request=None):
        if not settings.GOOGLE_CLIENT_ID:
            raise ValidationFailed("Google sign-in is not configured on this server", code="google_not_configured")
        from google.auth.transport import requests as google_requests
        from google.oauth2 import id_token

        try:
            info = id_token.verify_oauth2_token(payload.credential, google_requests.Request(), settings.GOOGLE_CLIENT_ID)
        except Exception:
            raise NotAuthenticated("Invalid Google token")

        email = (info.get("email") or "").lower()
        if not email or not info.get("email_verified", False):
            raise ValidationFailed("Google account email is not verified")
        user = User.objects.filter(email__iexact=email, is_active=True).first()
        if not user:
            raise PermissionDenied("This email is not registered. Please sign up or accept an invitation first.")
        if not OrgUser.objects.filter(user=user, is_active=True).exists():
            raise PermissionDenied("Your account is not an active member of any organisation")

        data, tokens = AuthService._session(user, payload.org_slug, "Google login successful")
        org = Organisation.objects.get(slug=data["res"]["org_slug"])
        audit_service.record(org, user, "auth.login", "user", user.pk, metadata={"method": "google"}, request=request)
        return data, tokens
