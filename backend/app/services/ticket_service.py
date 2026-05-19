# from app.models.ticket import Ticket


# def create_ticket(
#     organisation,
#     user,
#     payload,
# ):
#     ticket = Ticket.objects.create(
#         organisation=organisation,
#         title=payload.title,
#         description=payload.description,
#         priority=payload.priority,
#         created_by=user,
#     )

#     return ticket

from django.shortcuts import get_object_or_404
from app.models.ticket import Ticket, TicketComment


def create_ticket(organisation, user, payload):
    ticket = Ticket.objects.create(
        organisation=organisation,
        title=payload.title,
        description=payload.description,
        priority=payload.priority,
        created_by=user,
    )
    return ticket


def list_tickets(user):
    if user.role in ["ADMIN", "MANAGER"]:
        return Ticket.objects.filter(organisation=user.organisation)

    if user.role == "AGENT":
        return Ticket.objects.filter(
            organisation=user.organisation,
            assigned_to=user,
        )

    return Ticket.objects.filter(
        organisation=user.organisation,
        created_by=user,
    )


def get_ticket(ticket_id, user):
    ticket = get_object_or_404(
        Ticket,
        pk=ticket_id,
        organisation=user.organisation,
    )

    if user.role == "USER" and ticket.created_by != user:
        raise PermissionError("You cannot view this ticket")

    if user.role == "AGENT" and ticket.assigned_to != user:
        raise PermissionError("You cannot view this ticket")

    return ticket


def assign_ticket(ticket_id, assigned_to, user):
    if user.role not in ["ADMIN", "MANAGER"]:
        raise PermissionError("Only admin or manager can assign tickets")

    ticket = get_object_or_404(
        Ticket,
        pk=ticket_id,
        organisation=user.organisation,
    )

    ticket.assigned_to = assigned_to
    ticket.status = "ASSIGNED"
    ticket.save()

    return ticket


def add_comment(ticket_id, user, payload):
    ticket = get_ticket(ticket_id, user)

    comment = TicketComment.objects.create(
        ticket=ticket,
        user=user,
        message=payload.message,
        is_internal=payload.is_internal or False,
    )

    return comment