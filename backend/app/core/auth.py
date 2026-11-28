"""
JWT authentication for the API.

Tokens are read from the ``Authorization: Bearer`` header (API clients, Swagger)
or from the ``access_token`` HttpOnly cookie (the web app). Cookie-authenticated
unsafe requests must carry ``X-Requested-With``: browsers only allow that header
cross-origin after a CORS preflight, which only the configured frontend passes,
so it acts as a CSRF guard for cookie auth.

On success ``request.auth`` is a :class:`TenantContext` for the active
organisation, which every service uses to scope its queries.
"""

from dataclasses import dataclass, field

from django.contrib.auth import get_user_model
from ninja.security import APIKeyCookie
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import AccessToken

from app.core.constants import ACCESS_COOKIE, ORG_HEADER
from app.core.exceptions import NotAuthenticated, PermissionDenied
from app.core.permissions import permissions_for

SAFE_METHODS = {"GET", "HEAD", "OPTIONS"}


@dataclass
class TenantContext:
    user: object
    membership: object
    org: object
    role: str
    permissions: frozenset = field(default_factory=frozenset)

    @property
    def org_id(self):
        return self.org.pk


def resolve_membership(user, org_ref=None):
    from app.models import OrgUser

    memberships = (
        OrgUser.objects.select_related("org", "role")
        .filter(user=user, is_active=True)
        .order_by("id")
    )
    if org_ref:
        lookup = {"org__id": int(org_ref)} if str(org_ref).isdigit() else {"org__slug": org_ref}
        membership = memberships.filter(**lookup).first()
        if not membership:
            raise PermissionDenied("You are not a member of this organisation")
        return membership
    return memberships.first()


def build_context(user, org_ref=None):
    membership = resolve_membership(user, org_ref)
    if not membership:
        raise PermissionDenied("Your account is not an active member of any organisation")
    role = membership.role_slug
    return TenantContext(
        user=user,
        membership=membership,
        org=membership.org,
        role=role,
        permissions=permissions_for(role),
    )


class JWTAuth(APIKeyCookie):
    param_name = ACCESS_COOKIE

    def __init__(self):
        super().__init__(csrf=False)

    def _get_key(self, request):
        header = request.headers.get("Authorization", "")
        if header.startswith("Bearer "):
            request._auth_via_cookie = False
            return header.split(" ", 1)[1].strip()
        token = request.COOKIES.get(self.param_name)
        if token:
            request._auth_via_cookie = True
        return token

    def authenticate(self, request, key):
        if not key:
            return None

        if getattr(request, "_auth_via_cookie", False) and request.method not in SAFE_METHODS:
            if not request.headers.get("X-Requested-With"):
                raise PermissionDenied("Missing X-Requested-With header", code="csrf_failed")

        try:
            token = AccessToken(key)
        except TokenError:
            raise NotAuthenticated("Session expired or invalid token", code="token_invalid")

        User = get_user_model()
        user = User.objects.filter(pk=token.get("user_id"), is_active=True).first()
        if not user:
            raise NotAuthenticated("User account is inactive or no longer exists")

        ctx = build_context(user, request.headers.get(ORG_HEADER))
        request.user = user
        return ctx


jwt_auth = JWTAuth()
