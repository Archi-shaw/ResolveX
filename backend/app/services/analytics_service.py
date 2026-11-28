"""Organisation analytics computed from live ticket data with database aggregation."""

from datetime import timedelta

from django.db.models import Avg, Count, DurationField, ExpressionWrapper, F, Q
from django.db.models.functions import TruncDate
from django.utils import timezone

from app.core import permissions as P
from app.models import OrgUser, Ticket
from app.services.ticket_service import visible_tickets

STATUSES = Ticket.STATUSES
PRIORITIES = Ticket.PRIORITIES


def _seconds(duration):
    return int(duration.total_seconds()) if duration else None


def overview(ctx, date_from=None, date_to=None):
    org_wide = P.has_perm(ctx.role, P.ANALYTICS_VIEW)
    base = Ticket.objects.filter(organisation=ctx.org) if org_wide else visible_tickets(ctx)

    today = timezone.localdate()
    if not date_to:
        date_to = today
    if not date_from:
        date_from = date_to - timedelta(days=29)
    qs = base.filter(created_at__date__gte=date_from, created_at__date__lte=date_to)

    status_counts = dict(qs.values_list("status").annotate(c=Count("id")).values_list("status", "c"))
    priority_counts = dict(qs.values_list("priority").annotate(c=Count("id")).values_list("priority", "c"))
    total = sum(status_counts.values())

    resolution = ExpressionWrapper(F("resolved_at") - F("created_at"), output_field=DurationField())
    avg_resolution = qs.filter(resolved_at__isnull=False).aggregate(v=Avg(resolution))["v"]

    open_count = sum(status_counts.get(s, 0) for s in ("OPEN", "ASSIGNED", "IN_PROGRESS"))
    done_count = status_counts.get("RESOLVED", 0) + status_counts.get("CLOSED", 0)

    created_by_day = dict(
        qs.annotate(d=TruncDate("created_at")).values("d").annotate(c=Count("id")).values_list("d", "c")
    )
    resolved_by_day = dict(
        base.filter(resolved_at__date__gte=date_from, resolved_at__date__lte=date_to)
        .annotate(d=TruncDate("resolved_at"))
        .values("d")
        .annotate(c=Count("id"))
        .values_list("d", "c")
    )
    trend = []
    day = date_from
    while day <= date_to:
        trend.append({"date": day.isoformat(), "created": created_by_day.get(day, 0), "resolved": resolved_by_day.get(day, 0)})
        day += timedelta(days=1)

    agents = []
    if org_wide:
        rows = (
            qs.filter(assigned_to__isnull=False)
            .values("assigned_to_id", "assigned_to__email", "assigned_to__first_name")
            .annotate(
                assigned=Count("id"),
                in_progress=Count("id", filter=Q(status="IN_PROGRESS")),
                resolved=Count("id", filter=Q(status__in=["RESOLVED", "CLOSED"])),
                avg_resolution=Avg(resolution, filter=Q(resolved_at__isnull=False)),
            )
            .order_by("-resolved", "-assigned")
        )
        agents = [
            {
                "user_id": r["assigned_to_id"],
                "email": r["assigned_to__email"],
                "name": r["assigned_to__first_name"] or r["assigned_to__email"],
                "assigned": r["assigned"],
                "in_progress": r["in_progress"],
                "resolved": r["resolved"],
                "avg_resolution_seconds": _seconds(r["avg_resolution"]),
            }
            for r in rows
        ]

    return {
        "scope": "organisation" if org_wide else "personal",
        "date_from": date_from.isoformat(),
        "date_to": date_to.isoformat(),
        "totals": {
            "total": total,
            "open": status_counts.get("OPEN", 0),
            "assigned": status_counts.get("ASSIGNED", 0),
            "in_progress": status_counts.get("IN_PROGRESS", 0),
            "resolved": status_counts.get("RESOLVED", 0),
            "closed": status_counts.get("CLOSED", 0),
            "unassigned_open": qs.filter(status="OPEN", assigned_to__isnull=True).count(),
            "overdue": qs.filter(due_date__lt=timezone.now()).exclude(status__in=["RESOLVED", "CLOSED"]).count(),
        },
        "by_status": [{"key": s, "count": status_counts.get(s, 0)} for s in STATUSES],
        "by_priority": [{"key": p, "count": priority_counts.get(p, 0)} for p in PRIORITIES],
        "avg_resolution_seconds": _seconds(avg_resolution),
        "open_vs_closed": {"open": open_count, "closed": done_count, "ratio": round(open_count / done_count, 2) if done_count else None},
        "trend": trend,
        "agents": agents,
        "members": OrgUser.objects.filter(org=ctx.org, is_active=True).count() if org_wide else None,
    }
