from ninja import Router
from django.http import HttpResponse
from app.schemas.auth_schema import (
    LoginSchema,
    CreateOrganisation,
    UserSignupSchema,
    ForgotPasswordSchema,
    ResetPasswordSchema,
    GoogleAuthSchema,
)
from app.services.auth_service import AuthService

router = Router(tags=["Auth"])


def set_auth_cookies(response: HttpResponse, data: dict):
    response.set_cookie(
        key="access_token",
        value=data["res"]["access"],
        httponly=True,
        secure=False,
        samesite="Lax",
        max_age=60 * 60,
    )

    response.set_cookie(
        key="refresh_token",
        value=data["res"]["refresh"],
        httponly=True,
        secure=False,
        samesite="Lax",
        max_age=7 * 24 * 60 * 60,
    )


@router.post("/create-org/")
def create_organisation(request, response: HttpResponse, payload: CreateOrganisation):
    data = AuthService.create_organisation(payload)
    set_auth_cookies(response, data)
    return data


@router.post("/register-user/")
def register_user(request, response: HttpResponse, payload: UserSignupSchema):
    data = AuthService.signup_user(payload)
    set_auth_cookies(response, data)
    return data


@router.post("/login/")
def login(request, response: HttpResponse, payload: LoginSchema):
    data = AuthService.login(payload)
    set_auth_cookies(response, data)
    return data

@router.post("/forgot-password/")
def forgot_password(request, payload: ForgotPasswordSchema):
    return AuthService.forgot_password(payload)


@router.post("/reset-password/")
def reset_password(request, payload: ResetPasswordSchema):
    return AuthService.reset_password(payload)

@router.post("/google/")
def google_auth(request, response: HttpResponse, payload: GoogleAuthSchema):
    data = AuthService.google_auth(payload)

    response.set_cookie(
        key="access_token",
        value=data["res"]["access"],
        httponly=True,
        secure=False,
        samesite="Lax",
        max_age=60 * 60,
    )

    response.set_cookie(
        key="refresh_token",
        value=data["res"]["refresh"],
        httponly=True,
        secure=False,
        samesite="Lax",
        max_age=7 * 24 * 60 * 60,
    )

    return data