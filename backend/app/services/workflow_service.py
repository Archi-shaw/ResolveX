"""Ticket state machine: OPEN -> ASSIGNED -> IN_PROGRESS -> RESOLVED -> CLOSED."""

from django.db import transaction
from django.utils import timezone

from app.core import permissions as P
from app.core.exceptions import PermissionDenied, ValidationFailed
from app.models import Notification, Ticket, TicketEvent
from app.services import audit_service, notification_service

ALLOWED_TRANSITIONS = {
    "OPEN": ["ASSIGNED"],
    "ASSIGNED": ["IN_PROGRESS"],
    "IN_PROGRESS": ["RESOLVED"],
    "RESOLVED": ["CLOSED"],
    "CLOSED": [],
}

STATUS_LABELS = dict(Ticket.STATUS_CHOICES)


def validate_transition(ticket: Ticket, new_status: str):
    allowed = ALLOWED_TRANSITIONS.get(ticket.status, [])
    if new_status not in allowed:
        raise ValidationFailed(
            f"Cannot move ticket from {ticket.status} to {new_status}",
            code="invalid_transition",
        )


def available_actions(ctx, ticket):
    """Workflow actions the current member may perform on ``ticket`` (drives the UI)."""
    actions = []
    is_assignee = ticket.assigned_to_id == ctx.user.pk
    if ticket.status in ("OPEN", "ASSIGNED", "IN_PROGRESS") and P.has_perm(ctx.role, P.TICKET_ASSIGN):
        actions.append("assign")
    if ticket.status == "ASSIGNED" and is_assignee and P.has_perm(ctx.role, P.TICKET_WORK):
        actions.append("start")
    if ticket.status == "IN_PROGRESS" and (
        (is_assignee and P.has_perm(ctx.role, P.TICKET_WORK)) or P.has_perm(ctx.role, P.TICKET_RESOLVE_ANY)
    ):
        actions.append("resolve")
    if ticket.status == "RESOLVED" and P.has_perm(ctx.role, P.TICKET_CLOSE):
        actions.append("close")
    return actions


def _apply(ctx, ticket, new_status, request=None):
    old_status = ticket.status
    now = timezone.now()
    ticket.status = new_status
    fields = ["status", "updated_at"]
    if new_status == "IN_PROGRESS":
        ticket.started_at = now
        fields.append("started_at")
    elif new_status == "RESOLVED":
        ticket.resolved_at = now
        fields.append("resolved_at")
    elif new_status == "CLOSED":
        ticket.closed_at = now
        ticket.is_closed = True
        fields += ["closed_at", "is_closed"]
    ticket.save(update_fields=fields)

    TicketEvent.objects.create(
        ticket=ticket,
        actor=ctx.user,
        event_type=TicketEvent.STATUS_CHANGED,
        from_value=old_status,
        to_value=new_status,
    )
    audit_service.record(
        ctx.org,
        ctx.user,
        "ticket.status_changed",
        "ticket",
        ticket.pk,
        before={"status": old_status},
        after={"status": new_status},
        request=request,
    )

    label = STATUS_LABELS.get(new_status, new_status)
    if new_status == "RESOLVED":
        notification_service.notify(
            ctx.org,
            [ticket.created_by_id],
            Notification.TICKET_RESOLVED,
            f"Ticket #{ticket.pk} was resolved",
            ticket.title,
            ticket=ticket,
            actor=ctx.user,
        )
        others = [ticket.assigned_to_id]
    else:
        others = [ticket.created_by_id, ticket.assigned_to_id]
    notification_service.notify(
        ctx.org,
        others,
        Notification.TICKET_STATUS,
        f"Ticket #{ticket.pk} moved to {label}",
        ticket.title,
        ticket=ticket,
        actor=ctx.user,
    )
    return ticket


def _locked(ctx, ticket):
    return Ticket.objects.select_for_update().get(pk=ticket.pk, organisation=ctx.org)


@transaction.atomic
def start_ticket(ctx, ticket, request=None):
    ticket = _locked(ctx, ticket)
    validate_transition(ticket, "IN_PROGRESS")
    if ticket.assigned_to_id != ctx.user.pk or not P.has_perm(ctx.role, P.TICKET_WORK):
        raise PermissionDenied("Only the assigned agent can start this ticket")
    return _apply(ctx, ticket, "IN_PROGRESS", request)


@transaction.atomic
def resolve_ticket(ctx, ticket, request=None):
    ticket = _locked(ctx, ticket)
    validate_transition(ticket, "RESOLVED")
    is_assignee = ticket.assigned_to_id == ctx.user.pk and P.has_perm(ctx.role, P.TICKET_WORK)
    if not (is_assignee or P.has_perm(ctx.role, P.TICKET_RESOLVE_ANY)):
        raise PermissionDenied("Only the assigned agent or a manager can resolve this ticket")
    return _apply(ctx, ticket, "RESOLVED", request)


@transaction.atomic
def close_ticket(ctx, ticket, request=None):
    ticket = _locked(ctx, ticket)
    validate_transition(ticket, "CLOSED")
    if not P.has_perm(ctx.role, P.TICKET_CLOSE):
        raise PermissionDenied("Only an admin or manager can close tickets")
    return _apply(ctx, ticket, "CLOSED", request)


TRANSITION_HANDLERS = {
    "IN_PROGRESS": start_ticket,
    "RESOLVED": resolve_ticket,
    "CLOSED": close_ticket,
}


def transition(ctx, ticket, new_status, request=None):
    handler = TRANSITION_HANDLERS.get(new_status)
    if not handler:
        if new_status == "ASSIGNED":
            raise ValidationFailed("Use the assign endpoint to assign a ticket", code="invalid_transition")
        raise ValidationFailed(f"Unknown status {new_status}", code="invalid_transition")
    return handler(ctx, ticket, request)
