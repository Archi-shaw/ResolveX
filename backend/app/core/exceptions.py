"""Domain exceptions and the API-wide error handlers that map them to HTTP responses."""

import logging

from django.core.exceptions import ValidationError as DjangoValidationError
from django.http import Http404
from ninja.errors import AuthenticationError, HttpError
from ninja.errors import ValidationError as NinjaValidationError

logger = logging.getLogger("resolvex")


class AppError(Exception):
    status_code = 400
    code = "bad_request"

    def __init__(self, message, code=None):
        super().__init__(message)
        self.message = message
        if code:
            self.code = code


class ValidationFailed(AppError):
    status_code = 400
    code = "validation_error"


class NotAuthenticated(AppError):
    status_code = 401
    code = "not_authenticated"


class PermissionDenied(AppError):
    status_code = 403
    code = "permission_denied"


class NotFound(AppError):
    status_code = 404
    code = "not_found"


class Conflict(AppError):
    status_code = 409
    code = "conflict"


class RateLimited(AppError):
    status_code = 429
    code = "rate_limited"


def _error(api, request, status, message, code, extra=None):
    body = {"detail": message, "code": code}
    if extra:
        body.update(extra)
    return api.create_response(request, body, status=status)


def register_exception_handlers(api):
    @api.exception_handler(AppError)
    def handle_app_error(request, exc):
        return _error(api, request, exc.status_code, exc.message, exc.code)

    @api.exception_handler(AuthenticationError)
    def handle_auth_error(request, exc):
        return _error(api, request, 401, "Authentication credentials were not provided or are invalid", "not_authenticated")

    @api.exception_handler(NinjaValidationError)
    def handle_validation(request, exc):
        return _error(api, request, 422, "Invalid request data", "validation_error", {"errors": exc.errors})

    @api.exception_handler(HttpError)
    def handle_http_error(request, exc):
        return _error(api, request, exc.status_code, str(exc), "error")

    @api.exception_handler(Http404)
    def handle_404(request, exc):
        return _error(api, request, 404, "Not found", "not_found")

    @api.exception_handler(DjangoValidationError)
    def handle_django_validation(request, exc):
        message = " ".join(exc.messages) if hasattr(exc, "messages") else str(exc)
        return _error(api, request, 400, message, "validation_error")

    @api.exception_handler(PermissionError)
    def handle_permission_error(request, exc):
        return _error(api, request, 403, str(exc) or "Permission denied", "permission_denied")

    @api.exception_handler(Exception)
    def handle_unexpected(request, exc):
        logger.exception("Unhandled API error on %s %s", request.method, request.path)
        return _error(api, request, 500, "An unexpected error occurred", "server_error")
