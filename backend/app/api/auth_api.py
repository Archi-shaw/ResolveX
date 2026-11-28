from django.http import HttpResponse
from ninja import Router

from app.api.cookies import clear_auth_cookies, set_auth_cookies
from app.core.auth import jwt_auth
from app.core.constants import REFRESH_COOKIE
from app.core.ratelimit import check_rate_limit
from app.schemas.auth_schema import (
    ChangePasswordSchema,
    CreateOrganisation,
    ForgotPasswordSchema,
    GoogleAuthSchema,
    LoginSchema,
    ResetPasswordSchema,
    UserSignupSchema,
)
from app.services.auth_service import AuthService, me_payload

router = Router(tags=["Auth"])


@router.post("/create-org/", auth=None)
def create_organisation(request, response: HttpResponse, payload: CreateOrganisation):
    check_rate_limit(request, "signup", limit=10, window_seconds=3600)
    data, tokens = AuthService.create_organisation(payload, request)
    set_auth_cookies(response, tokens)
    return data


@router.post("/register-user/", auth=None)
def register_user(request, response: HttpResponse, payload: UserSignupSchema):
    check_rate_limit(request, "signup", limit=10, window_seconds=3600)
    data, tokens = AuthService.signup_user(payload, request)
    set_auth_cookies(response, tokens)
    return data


@router.post("/login/", auth=None)
def login(request, response: HttpResponse, payload: LoginSchema):
    check_rate_limit(request, "login", limit=10, window_seconds=300, key_suffix=(payload.email or "").lower())
    data, tokens = AuthService.login(payload, request)
    set_auth_cookies(response, tokens)
    return data


@router.post("/google/", auth=None)
def google_auth(request, response: HttpResponse, payload: GoogleAuthSchema):
    check_rate_limit(request, "login", limit=20, window_seconds=300)
    data, tokens = AuthService.google_auth(payload, request)
    set_auth_cookies(response, tokens)
    return data


@router.post("/refresh/", auth=None)
def refresh(request, response: HttpResponse):
    check_rate_limit(request, "refresh", limit=60, window_seconds=60)
    tokens = AuthService.refresh(request.COOKIES.get(REFRESH_COOKIE))
    set_auth_cookies(response, tokens)
    return {"success": True}


@router.post("/logout/", auth=None)
def logout(request, response: HttpResponse):
    ctx = None
    try:
        ctx = jwt_auth(request)
    except Exception:
        ctx = None
    AuthService.logout(request.COOKIES.get(REFRESH_COOKIE), ctx, request)
    clear_auth_cookies(response)
    return {"success": True, "message": "Logged out"}


@router.get("/me/", auth=jwt_auth)
def me(request):
    return me_payload(request.auth)


@router.post("/change-password/", auth=jwt_auth)
def change_password(request, payload: ChangePasswordSchema):
    check_rate_limit(request, "change-password", limit=10, window_seconds=600)
    return AuthService.change_password(request.auth, payload, request)


@router.post("/forgot-password/", auth=None)
def forgot_password(request, payload: ForgotPasswordSchema):
    check_rate_limit(request, "forgot", limit=5, window_seconds=900)
    return AuthService.forgot_password(payload)


@router.post("/reset-password/", auth=None)
def reset_password(request, payload: ResetPasswordSchema):
    check_rate_limit(request, "reset", limit=10, window_seconds=900)
    return AuthService.reset_password(payload, request)
