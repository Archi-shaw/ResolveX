from datetime import date
from typing import Optional

from ninja import Router

from app.core import permissions as P
from app.core.pagination import paginate
from app.schemas.serializers import audit_out
from app.services import audit_service

router = Router(tags=["Audit Logs"])


@router.get("/")
def list_audit_logs_api(
    request,
    page: int = 1,
    page_size: int = 25,
    action: Optional[str] = None,
    resource_type: Optional[str] = None,
    actor_id: Optional[int] = None,
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    search: Optional[str] = None,
):
    P.require_perm(request.auth, P.AUDIT_VIEW, "Only admins can view audit logs")
    qs = audit_service.list_logs(request.auth, action, resource_type, actor_id, date_from, date_to, search)
    return paginate(qs, page, page_size, audit_out)


@router.get("/actions/")
def list_audit_actions_api(request):
    P.require_perm(request.auth, P.AUDIT_VIEW, "Only admins can view audit logs")
    from app.models import AuditLog

    # order_by() clears the model's default ordering so DISTINCT applies to `action` only.
    return list(
        AuditLog.objects.filter(organisation=request.auth.org)
        .order_by("action")
        .values_list("action", flat=True)
        .distinct()
    )
