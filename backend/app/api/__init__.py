from ninja import NinjaAPI

from app.api.analytics_api import router as analytics_router
from app.api.audit_logs_api import router as audit_logs_router
from app.api.auth_api import router as auth_router
from app.api.health_api import router as health_router
from app.api.invitations_api import router as invitations_router
from app.api.notifications_api import router as notifications_router
from app.api.organization_api import router as organization_router
from app.api.tickets_api import router as tickets_router
from app.api.users_api import router as users_router
from app.core.auth import jwt_auth
from app.core.exceptions import register_exception_handlers

api = NinjaAPI(
    title="ResolveX Pro API",
    version="1.0.0",
    description="Multi-tenant ticketing API. Authenticate with the `access_token` cookie set by "
    "`/auth/login/` or with an `Authorization: Bearer <token>` header. Use the optional "
    "`X-Organisation` header (slug or id) to act in a specific organisation.",
    auth=jwt_auth,
    urls_namespace="api-v1",
)

register_exception_handlers(api)

api.add_router("/health/", health_router)
api.add_router("/auth/", auth_router)
api.add_router("/invitations/", invitations_router)
api.add_router("/organizations/", organization_router)
api.add_router("/users/", users_router)
api.add_router("/tickets/", tickets_router)
api.add_router("/notifications/", notifications_router)
api.add_router("/analytics/", analytics_router)
api.add_router("/audit-logs/", audit_logs_router)
