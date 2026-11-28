import logging

from app.core.middleware import client_ip
from app.models import AuditLog

logger = logging.getLogger("resolvex.audit")


def record(org, actor, action, resource_type, resource_id="", before=None, after=None, metadata=None, request=None):
    """Append an audit entry. Never raises: auditing must not break the business operation."""
    try:
        return AuditLog.objects.create(
            organisation=org,
            actor=actor if getattr(actor, "pk", None) else None,
            actor_email=getattr(actor, "email", "") or "",
            action=action,
            resource_type=resource_type,
            resource_id=str(resource_id or ""),
            before=before,
            after=after,
            metadata=metadata or {},
            ip_address=client_ip(request) if request else None,
            user_agent=(request.headers.get("User-Agent", "")[:255] if request else ""),
        )
    except Exception:  # pragma: no cover - defensive
        logger.exception("Failed to write audit log %s", action)
        return None


def list_logs(ctx, action=None, resource_type=None, actor_id=None, date_from=None, date_to=None, search=None):
    qs = AuditLog.objects.filter(organisation=ctx.org).select_related("actor")
    if action:
        qs = qs.filter(action=action)
    if resource_type:
        qs = qs.filter(resource_type=resource_type)
    if actor_id:
        qs = qs.filter(actor_id=actor_id)
    if date_from:
        qs = qs.filter(created_at__date__gte=date_from)
    if date_to:
        qs = qs.filter(created_at__date__lte=date_to)
    if search:
        qs = qs.filter(actor_email__icontains=search) | qs.filter(action__icontains=search)
    return qs.order_by("-created_at", "-id")
