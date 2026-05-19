# from ninja import Router
# from app.schemas.ticket_schema import CreateTicketSchema
# from app.services.ticket_service import create_ticket
# from app.models.ticket import Ticket
# from app.services.workflow_service import start_ticket, resolve_ticket, close_ticket


# router = Router()


# @router.post("/")
# def create_ticket_api(request, payload: CreateTicketSchema):
#     ticket = create_ticket(
#         organisation=request.user.organisation,
#         user=request.user,
#         payload=payload,
#     )

#     return {
#         "id": ticket.pk,
#         "message": "Ticket created successfully"
#     }

# @router.post("/{ticket_id}/start/")
# def start_ticket_api(request, ticket_id: int):
#     ticket = Ticket.objects.get(id=ticket_id)
#     ticket = start_ticket(ticket, request.user)

#     return {
#         "id": ticket.pk,
#         "status": ticket.status,
#         "message": "Ticket started"
#     }


# @router.post("/{ticket_id}/resolve/")
# def resolve_ticket_api(request, ticket_id: int):
#     ticket = Ticket.objects.get(id=ticket_id)
#     ticket = resolve_ticket(ticket, request.user)

#     return {
#         "id": ticket.pk,
#         "status": ticket.status,
#         "message": "Ticket resolved"
#     }


# @router.post("/{ticket_id}/close/")
# def close_ticket_api(request, ticket_id: int):
#     ticket = Ticket.objects.get(id=ticket_id)
#     ticket = close_ticket(ticket, request.user)

#     return {
#         "id": ticket.pk,
#         "status": ticket.status,
#         "message": "Ticket closed"
#     }


from ninja import Router
from django.shortcuts import get_object_or_404

from app.models.ticket import Ticket
from app.schemas.ticket_schema import (
    CreateTicketSchema,
    AssignTicketSchema,
    TicketCommentSchema,
)

from app.services.ticket_service import (
    create_ticket,
    list_tickets,
    get_ticket,
    assign_ticket,
    add_comment,
)

from app.services.workflow_service import (
    start_ticket,
    resolve_ticket,
    close_ticket,
)

router = Router()


def format_ticket(ticket):
    return {
        "id": ticket.pk,
        "title": ticket.title,
        "description": ticket.description,
        "created_by": ticket.created_by.email,
        "assigned_to": ticket.assigned_to.email if ticket.assigned_to else None,
        "priority": ticket.priority,
        "status": ticket.status,
        "created_at": ticket.created_at,
        "updated_at": ticket.updated_at,
        "due_date": ticket.due_date,
        "duration": str(ticket.duration),
    }


@router.post("/")
def create_ticket_api(request, payload: CreateTicketSchema):
    ticket = create_ticket(
        organisation=request.user.organisation,
        user=request.user,
        payload=payload,
    )

    return {
        "id": ticket.pk,
        "message": "Ticket created successfully",
    }


@router.get("/")
def list_ticket_api(request):
    tickets = list_tickets(request.user)
    return [format_ticket(ticket) for ticket in tickets]


@router.get("/{ticket_id}/")
def get_ticket_api(request, ticket_id: int):
    ticket = get_ticket(ticket_id, request.user)
    return format_ticket(ticket)


@router.post("/{ticket_id}/assign/")
def assign_ticket_api(request, ticket_id: int, payload: AssignTicketSchema):
    ticket = assign_ticket(
        ticket_id=ticket_id,
        assigned_to=payload.assigned_to,
        user=request.user,
    )

    return {
        "id": ticket.pk,
        "status": ticket.status,
        "message": "Ticket assigned successfully",
    }


@router.post("/{ticket_id}/start/")
def start_ticket_api(request, ticket_id: int):
    ticket = get_object_or_404(
        Ticket,
        pk=ticket_id,
        organisation=request.user.organisation,
    )

    ticket = start_ticket(ticket, request.user)

    return {
        "id": ticket.pk,
        "status": ticket.status,
        "message": "Ticket started",
    }


@router.post("/{ticket_id}/resolve/")
def resolve_ticket_api(request, ticket_id: int):
    ticket = get_object_or_404(
        Ticket,
        pk=ticket_id,
        organisation=request.user.organisation,
    )

    ticket = resolve_ticket(ticket, request.user)

    return {
        "id": ticket.pk,
        "status": ticket.status,
        "message": "Ticket resolved",
    }


@router.post("/{ticket_id}/close/")
def close_ticket_api(request, ticket_id: int):
    ticket = get_object_or_404(
        Ticket,
        pk=ticket_id,
        organisation=request.user.organisation,
    )

    ticket = close_ticket(ticket, request.user)

    return {
        "id": ticket.pk,
        "status": ticket.status,
        "message": "Ticket closed",
    }


@router.post("/{ticket_id}/comments/")
def add_comment_api(request, ticket_id: int, payload: TicketCommentSchema):
    comment = add_comment(ticket_id, request.user, payload)

    return {
        "id": comment.pk,
        "message": "Comment added successfully",
    }