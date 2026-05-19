from ninja import NinjaAPI

from app.api.auth_api import router as auth_router
# from app.api.users_api import router as users_router
# from app.api.organization_api import router as organization_router
from app.api.tickets_api import router as tickets_router
# from app.api.invitations_api import router as invitations_router
# from app.api.notifications_api import router as notifications_router
# from app.api.analytics_api import router as analytics_router
# from app.api.audit_logs_api import router as audit_logs_router
# from app.api.feature_flags_api import router as feature_flags_router
# from app.api.setup_api import router as setup_router

api = NinjaAPI(
    title="ResolveX Pro API",
    version="1.0.0"
)

api.add_router("/auth/", auth_router)
# api.add_router("/users/", users_router)
# api.add_router("/organizations/", organization_router)
api.add_router("/tickets/", tickets_router)
# api.add_router("/invitations/", invitations_router)
# api.add_router("/notifications/", notifications_router)
# api.add_router("/analytics/", analytics_router)
# api.add_router("/audit-logs/", audit_logs_router)
# api.add_router("/feature-flags/", feature_flags_router)
# api.add_router("/setup/", setup_router)