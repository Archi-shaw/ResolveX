from datetime import date
from typing import Optional

from django.http import FileResponse
from ninja import File, Router
from ninja.files import UploadedFile

from app.core.pagination import paginate
from app.schemas.serializers import attachment_out, comment_out, event_out, member_out, ticket_out
from app.schemas.ticket_schema import (
    AssignTicketSchema,
    CreateTicketSchema,
    TicketCommentSchema,
    TicketStatusUpdateSchema,
    UpdateTicketSchema,
)
from app.services import ticket_service, workflow_service

router = Router(tags=["Tickets"])


def ticket_detail(ctx, ticket):
    data = ticket_out(ticket)
    data["actions"] = workflow_service.available_actions(ctx, ticket)
    data["can_edit"] = ticket_service.can_edit(ctx, ticket)
    return data


@router.get("/")
def list_ticket_api(
    request,
    page: int = 1,
    page_size: int = 20,
    search: Optional[str] = None,
    status: Optional[str] = None,
    priority: Optional[str] = None,
    assigned_to: Optional[str] = None,
    created_by: Optional[str] = None,
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    sort: str = "-created_at",
):
    qs = ticket_service.list_tickets(
        request.auth, search, status, priority, assigned_to, created_by, date_from, date_to, sort
    )
    return paginate(qs, page, page_size, ticket_out)


@router.post("/", response={201: dict})
def create_ticket_api(request, payload: CreateTicketSchema):
    ticket = ticket_service.create_ticket(request.auth, payload, request)
    return 201, {"id": ticket.pk, "message": "Ticket created successfully", "ticket": ticket_out(ticket)}


@router.get("/assignees/")
def list_assignees_api(request):
    from app.core import permissions as P

    P.require_perm(request.auth, P.TICKET_ASSIGN)
    return [member_out(m) for m in ticket_service.assignable_members(request.auth)]


@router.get("/{ticket_id}/")
def get_ticket_api(request, ticket_id: int):
    return ticket_detail(request.auth, ticket_service.get_ticket(request.auth, ticket_id))


@router.patch("/{ticket_id}/")
def update_ticket_api(request, ticket_id: int, payload: UpdateTicketSchema):
    ticket = ticket_service.update_ticket(request.auth, ticket_id, payload, request)
    return ticket_detail(request.auth, ticket_service.get_ticket(request.auth, ticket.pk))


@router.post("/{ticket_id}/assign/")
def assign_ticket_api(request, ticket_id: int, payload: AssignTicketSchema):
    ticket = ticket_service.assign_ticket(request.auth, ticket_id, payload.assigned_to, request)
    return {"id": ticket.pk, "status": ticket.status, "message": "Ticket assigned successfully"}


def _transition(request, ticket_id, new_status, message):
    ticket = ticket_service.get_ticket(request.auth, ticket_id)
    ticket = workflow_service.transition(request.auth, ticket, new_status, request)
    return {"id": ticket.pk, "status": ticket.status, "message": message}


@router.post("/{ticket_id}/start/")
def start_ticket_api(request, ticket_id: int):
    return _transition(request, ticket_id, "IN_PROGRESS", "Ticket started")


@router.post("/{ticket_id}/resolve/")
def resolve_ticket_api(request, ticket_id: int):
    return _transition(request, ticket_id, "RESOLVED", "Ticket resolved")


@router.post("/{ticket_id}/close/")
def close_ticket_api(request, ticket_id: int):
    return _transition(request, ticket_id, "CLOSED", "Ticket closed")


@router.post("/{ticket_id}/transition/")
def transition_ticket_api(request, ticket_id: int, payload: TicketStatusUpdateSchema):
    return _transition(request, ticket_id, payload.status.upper(), "Ticket updated")


@router.get("/{ticket_id}/comments/")
def list_comments_api(request, ticket_id: int):
    return [comment_out(c) for c in ticket_service.list_comments(request.auth, ticket_id)]


@router.post("/{ticket_id}/comments/", response={201: dict})
def add_comment_api(request, ticket_id: int, payload: TicketCommentSchema):
    comment = ticket_service.add_comment(request.auth, ticket_id, payload, request)
    return 201, {"id": comment.pk, "message": "Comment added successfully", "comment": comment_out(comment)}


@router.get("/{ticket_id}/activity/")
def list_activity_api(request, ticket_id: int):
    return [event_out(e) for e in ticket_service.list_events(request.auth, ticket_id)]


@router.get("/{ticket_id}/attachments/")
def list_attachments_api(request, ticket_id: int):
    return [attachment_out(a) for a in ticket_service.list_attachments(request.auth, ticket_id)]


@router.post("/{ticket_id}/attachments/", response={201: dict})
def upload_attachment_api(request, ticket_id: int, file: File[UploadedFile]):
    attachment = ticket_service.add_attachment(request.auth, ticket_id, file, request)
    return 201, attachment_out(attachment)


@router.get("/{ticket_id}/attachments/{attachment_id}/download/")
def download_attachment_api(request, ticket_id: int, attachment_id: int):
    attachment = ticket_service.get_attachment(request.auth, ticket_id, attachment_id)
    response = FileResponse(
        attachment.file.open("rb"),
        as_attachment=True,
        filename=attachment.original_name,
        content_type=attachment.content_type or "application/octet-stream",
    )
    response["X-Content-Type-Options"] = "nosniff"
    response["Cache-Control"] = "private, no-store"
    return response
