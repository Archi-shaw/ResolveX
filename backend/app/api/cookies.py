from django.conf import settings

from app.core.constants import ACCESS_COOKIE, REFRESH_COOKIE


def set_auth_cookies(response, tokens):
    jwt = settings.SIMPLE_JWT
    common = {
        "httponly": True,
        "secure": settings.AUTH_COOKIE_SECURE,
        "samesite": settings.AUTH_COOKIE_SAMESITE,
        "domain": settings.AUTH_COOKIE_DOMAIN,
    }
    response.set_cookie(
        ACCESS_COOKIE, tokens["access"], max_age=int(jwt["ACCESS_TOKEN_LIFETIME"].total_seconds()), path="/", **common
    )
    response.set_cookie(
        REFRESH_COOKIE,
        tokens["refresh"],
        max_age=int(jwt["REFRESH_TOKEN_LIFETIME"].total_seconds()),
        # Refresh token is only ever sent to the auth endpoints.
        path="/api/v1/auth/",
        **common,
    )


def clear_auth_cookies(response):
    response.delete_cookie(ACCESS_COOKIE, path="/", domain=settings.AUTH_COOKIE_DOMAIN, samesite=settings.AUTH_COOKIE_SAMESITE)
    response.delete_cookie(
        REFRESH_COOKIE, path="/api/v1/auth/", domain=settings.AUTH_COOKIE_DOMAIN, samesite=settings.AUTH_COOKIE_SAMESITE
    )
