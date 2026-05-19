from django.utils import timezone
from app.models.ticket import Ticket


ALLOWED_TRANSITIONS = {
    "OPEN": ["ASSIGNED"],
    "ASSIGNED": ["IN_PROGRESS"],
    "IN_PROGRESS": ["RESOLVED"],
    "RESOLVED": ["CLOSED"],
    "CLOSED": [],
}


def validate_transition(ticket: Ticket, new_status: str):
    allowed = ALLOWED_TRANSITIONS.get(ticket.status, [])

    if new_status not in allowed:
        raise ValueError(
            f"Cannot move ticket from {ticket.status} to {new_status}"
        )


def start_ticket(ticket: Ticket, user):
    validate_transition(ticket, "IN_PROGRESS")

    if ticket.assigned_to != user:
        raise PermissionError("Only assigned agent can start this ticket")

    ticket.status = "IN_PROGRESS"
    ticket.save()

    return ticket


def resolve_ticket(ticket: Ticket, user):
    validate_transition(ticket, "RESOLVED")

    if ticket.assigned_to != user:
        raise PermissionError("Only assigned agent can resolve this ticket")

    ticket.status = "RESOLVED"
    ticket.resolved_at = timezone.now()
    ticket.save()

    return ticket


def close_ticket(ticket: Ticket, user):
    validate_transition(ticket, "CLOSED")

    if user.role not in ["ADMIN", "MANAGER"]:
        raise PermissionError("Only admin or manager can close ticket")

    ticket.status = "CLOSED"
    ticket.closed_at = timezone.now()
    ticket.is_closed = True
    ticket.save()

    return ticket
