"""Ticket use cases. Every query is scoped to ``ctx.org`` and to what the member's role may see."""

import mimetypes
from pathlib import Path

from django.conf import settings
from django.db import transaction
from django.db.models import Case, Count, IntegerField, Q, Value, When
from django.utils import timezone

from app.core import permissions as P
from app.core.constants import ASSIGNABLE_ROLES
from app.core.exceptions import NotFound, PermissionDenied, ValidationFailed
from app.models import Notification, OrgUser, Ticket, TicketAttachment, TicketComment, TicketEvent
from app.services import audit_service, notification_service

ALLOWED_ATTACHMENT_EXTENSIONS = {
    ".png", ".jpg", ".jpeg", ".gif", ".webp",
    ".pdf", ".txt", ".csv", ".log", ".md",
    ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx",
    ".zip", ".json",
}

PRIORITY_RANK = Case(
    When(priority="URGENT", then=Value(4)),
    When(priority="HIGH", then=Value(3)),
    When(priority="MEDIUM", then=Value(2)),
    When(priority="LOW", then=Value(1)),
    default=Value(0),
    output_field=IntegerField(),
)

SORT_FIELDS = {
    "created_at": "created_at",
    "-created_at": "-created_at",
    "updated_at": "updated_at",
    "-updated_at": "-updated_at",
    "due_date": "due_date",
    "-due_date": "-due_date",
    "status": "status",
    "-status": "-status",
    "priority": "priority_rank",
    "-priority": "-priority_rank",
    "title": "title",
    "-title": "-title",
}


# ---------------------------------------------------------------------------
# Visibility
# ---------------------------------------------------------------------------

def visible_tickets(ctx):
    qs = Ticket.objects.filter(organisation=ctx.org)
    if P.has_perm(ctx.role, P.TICKET_VIEW_ALL):
        return qs
    if P.has_perm(ctx.role, P.TICKET_WORK):
        return qs.filter(Q(assigned_to=ctx.user) | Q(created_by=ctx.user))
    return qs.filter(created_by=ctx.user)


def get_ticket(ctx, ticket_id):
    ticket = visible_tickets(ctx).select_related("created_by", "assigned_to").filter(pk=ticket_id).first()
    if not ticket:
        # Same response whether the ticket is in another tenant or simply hidden.
        raise NotFound("Ticket not found")
    return ticket


def list_tickets(
    ctx,
    search=None,
    status=None,
    priority=None,
    assigned_to=None,
    created_by=None,
    date_from=None,
    date_to=None,
    sort="-created_at",
):
    qs = (
        visible_tickets(ctx)
        .select_related("created_by", "assigned_to")
        .annotate(priority_rank=PRIORITY_RANK, comment_count=Count("comments", distinct=True))
    )
    if search:
        term = search.strip().lstrip("#")
        cond = Q(title__icontains=term) | Q(description__icontains=term)
        if term.isdigit():
            cond |= Q(pk=int(term))
        qs = qs.filter(cond)
    if status:
        statuses = [s.strip().upper() for s in status.split(",") if s.strip()]
        qs = qs.filter(status__in=statuses)
    if priority:
        priorities = [p.strip().upper() for p in priority.split(",") if p.strip()]
        qs = qs.filter(priority__in=priorities)
    if assigned_to:
        if assigned_to == "me":
            qs = qs.filter(assigned_to=ctx.user)
        elif assigned_to == "unassigned":
            qs = qs.filter(assigned_to__isnull=True)
        elif str(assigned_to).isdigit():
            qs = qs.filter(assigned_to_id=int(assigned_to))
    if created_by:
        if created_by == "me":
            qs = qs.filter(created_by=ctx.user)
        elif str(created_by).isdigit():
            qs = qs.filter(created_by_id=int(created_by))
    if date_from:
        qs = qs.filter(created_at__date__gte=date_from)
    if date_to:
        qs = qs.filter(created_at__date__lte=date_to)
    order = SORT_FIELDS.get(sort or "-created_at", "-created_at")
    return qs.order_by(order, "-id")


# ---------------------------------------------------------------------------
# Create / update
# ---------------------------------------------------------------------------

def _validate_priority(priority):
    value = (priority or "MEDIUM").upper()
    if value not in Ticket.PRIORITIES:
        raise ValidationFailed(f"Priority must be one of {', '.join(Ticket.PRIORITIES)}")
    return value


def _clean_text(value, field, max_len=None):
    value = (value or "").strip()
    if not value:
        raise ValidationFailed(f"{field} is required")
    if max_len and len(value) > max_len:
        raise ValidationFailed(f"{field} must be at most {max_len} characters")
    return value


@transaction.atomic
def create_ticket(ctx, payload, request=None):
    P.require_perm(ctx, P.TICKET_CREATE)
    ticket = Ticket.objects.create(
        organisation=ctx.org,
        title=_clean_text(payload.title, "Title", 255),
        description=_clean_text(payload.description, "Description"),
        priority=_validate_priority(payload.priority),
        due_date=getattr(payload, "due_date", None),
        created_by=ctx.user,
    )
    TicketEvent.objects.create(ticket=ticket, actor=ctx.user, event_type=TicketEvent.CREATED, to_value="OPEN")
    audit_service.record(
        ctx.org, ctx.user, "ticket.created", "ticket", ticket.pk,
        after={"title": ticket.title, "priority": ticket.priority},
        request=request,
    )
    notification_service.notify(
        ctx.org,
        notification_service.staff_ids(ctx.org),
        Notification.TICKET_CREATED,
        f"New ticket #{ticket.pk}: {ticket.title}",
        f"Raised by {ctx.user.email} with {ticket.priority.lower()} priority",
        ticket=ticket,
        actor=ctx.user,
    )
    return ticket


EDITABLE_FIELDS = ("title", "description", "priority", "due_date")


def can_edit(ctx, ticket):
    if ticket.status == "CLOSED":
        return False
    if P.has_perm(ctx.role, P.TICKET_UPDATE):
        return True
    return ticket.created_by_id == ctx.user.pk and ticket.status == "OPEN"


@transaction.atomic
def update_ticket(ctx, ticket_id, payload, request=None):
    ticket = get_ticket(ctx, ticket_id)
    ticket = Ticket.objects.select_for_update().get(pk=ticket.pk)
    if not can_edit(ctx, ticket):
        raise PermissionDenied("You cannot edit this ticket")

    data = payload.dict(exclude_unset=True)
    before, after = {}, {}
    for field in EDITABLE_FIELDS:
        if field not in data:
            continue
        value = data[field]
        if field == "title":
            value = _clean_text(value, "Title", 255)
        elif field == "description":
            value = _clean_text(value, "Description")
        elif field == "priority":
            value = _validate_priority(value)
        old = getattr(ticket, field)
        if old != value:
            before[field] = old.isoformat() if hasattr(old, "isoformat") else old
            after[field] = value.isoformat() if hasattr(value, "isoformat") else value
            setattr(ticket, field, value)

    if not after:
        return ticket

    ticket.save()
    for field in after:
        TicketEvent.objects.create(
            ticket=ticket,
            actor=ctx.user,
            event_type=TicketEvent.UPDATED,
            from_value=f"{field}:{before[field] if before[field] is not None else ''}"[:255],
            to_value=f"{field}:{after[field] if after[field] is not None else ''}"[:255],
        )
    audit_service.record(ctx.org, ctx.user, "ticket.updated", "ticket", ticket.pk, before=before, after=after, request=request)
    return ticket


# ---------------------------------------------------------------------------
# Assignment
# ---------------------------------------------------------------------------

def assignable_members(ctx):
    return (
        OrgUser.objects.select_related("user", "role")
        .filter(org=ctx.org, is_active=True, role__slug__in=ASSIGNABLE_ROLES, user__is_active=True)
        .order_by("user__first_name", "user__email")
    )


@transaction.atomic
def assign_ticket(ctx, ticket_id, assigned_to, request=None):
    P.require_perm(ctx, P.TICKET_ASSIGN, "Only an admin or manager can assign tickets")
    ticket = get_ticket(ctx, ticket_id)
    ticket = Ticket.objects.select_for_update().get(pk=ticket.pk)

    if ticket.status not in ("OPEN", "ASSIGNED", "IN_PROGRESS"):
        raise ValidationFailed(f"A {ticket.status} ticket cannot be reassigned", code="invalid_transition")

    member = assignable_members(ctx).filter(user_id=assigned_to).first()
    if not member:
        raise ValidationFailed("Assignee must be an active agent, manager or admin of this organisation")
    if ticket.assigned_to_id == member.user_id:
        raise ValidationFailed("Ticket is already assigned to this member")

    previous = ticket.assigned_to
    old_status = ticket.status
    ticket.assigned_to = member.user
    ticket.assigned_at = timezone.now()
    ticket.status = "ASSIGNED"
    ticket.save()

    TicketEvent.objects.create(
        ticket=ticket,
        actor=ctx.user,
        event_type=TicketEvent.ASSIGNED,
        from_value=previous.email if previous else "",
        to_value=member.user.email,
    )
    if old_status != "ASSIGNED":
        TicketEvent.objects.create(
            ticket=ticket, actor=ctx.user, event_type=TicketEvent.STATUS_CHANGED,
            from_value=old_status, to_value="ASSIGNED",
        )
    audit_service.record(
        ctx.org, ctx.user, "ticket.assigned", "ticket", ticket.pk,
        before={"assigned_to": previous.email if previous else None, "status": old_status},
        after={"assigned_to": member.user.email, "status": "ASSIGNED"},
        request=request,
    )
    notification_service.notify(
        ctx.org, [member.user_id], Notification.TICKET_ASSIGNED,
        f"Ticket #{ticket.pk} was assigned to you", ticket.title, ticket=ticket, actor=ctx.user,
    )
    if previous:
        notification_service.notify(
            ctx.org, [previous.pk], Notification.TICKET_UNASSIGNED,
            f"Ticket #{ticket.pk} was reassigned to {member.user.email}", ticket.title,
            ticket=ticket, actor=ctx.user,
        )
    notification_service.notify(
        ctx.org, [ticket.created_by_id], Notification.TICKET_STATUS,
        f"Ticket #{ticket.pk} was assigned", f"{member.user.email} is now handling your ticket",
        ticket=ticket, actor=ctx.user,
    )
    return ticket


# ---------------------------------------------------------------------------
# Comments, activity, attachments
# ---------------------------------------------------------------------------

def list_comments(ctx, ticket_id):
    ticket = get_ticket(ctx, ticket_id)
    qs = ticket.comments.select_related("user")
    if not P.has_perm(ctx.role, P.TICKET_INTERNAL_NOTE):
        qs = qs.filter(is_internal=False)
    return qs


@transaction.atomic
def add_comment(ctx, ticket_id, payload, request=None):
    ticket = get_ticket(ctx, ticket_id)
    P.require_perm(ctx, P.TICKET_COMMENT)
    is_internal = bool(getattr(payload, "is_internal", False))
    if is_internal and not P.has_perm(ctx.role, P.TICKET_INTERNAL_NOTE):
        raise PermissionDenied("You cannot add internal notes")
    if ticket.status == "CLOSED":
        raise ValidationFailed("Closed tickets cannot receive new comments")

    comment = TicketComment.objects.create(
        ticket=ticket,
        user=ctx.user,
        message=_clean_text(payload.message, "Message", 10000),
        is_internal=is_internal,
    )
    TicketEvent.objects.create(
        ticket=ticket, actor=ctx.user, event_type=TicketEvent.COMMENTED,
        to_value="internal" if is_internal else "public", is_internal=is_internal,
    )
    Ticket.objects.filter(pk=ticket.pk).update(updated_at=timezone.now())
    audit_service.record(
        ctx.org, ctx.user, "ticket.commented", "ticket", ticket.pk,
        metadata={"comment_id": comment.pk, "internal": is_internal}, request=request,
    )

    recipients = [ticket.created_by_id, ticket.assigned_to_id]
    if is_internal:
        allowed = set(
            OrgUser.objects.filter(
                org=ctx.org, user_id__in=[r for r in recipients if r], role__slug__in=ASSIGNABLE_ROLES
            ).values_list("user_id", flat=True)
        )
        recipients = [r for r in recipients if r in allowed]
    notification_service.notify(
        ctx.org, recipients, Notification.TICKET_COMMENT,
        f"New {'internal note' if is_internal else 'comment'} on #{ticket.pk}",
        comment.message[:200], ticket=ticket, actor=ctx.user,
    )
    return comment


def list_events(ctx, ticket_id):
    ticket = get_ticket(ctx, ticket_id)
    qs = ticket.events.select_related("actor")
    if not P.has_perm(ctx.role, P.TICKET_INTERNAL_NOTE):
        qs = qs.filter(is_internal=False)
    return qs


def list_attachments(ctx, ticket_id):
    ticket = get_ticket(ctx, ticket_id)
    return ticket.attachments.select_related("uploaded_by")


def validate_upload(upload):
    name = Path(upload.name or "").name
    ext = Path(name).suffix.lower()
    if not name or ext not in ALLOWED_ATTACHMENT_EXTENSIONS:
        raise ValidationFailed("This file type is not allowed")
    if upload.size <= 0:
        raise ValidationFailed("File is empty")
    if upload.size > settings.ATTACHMENT_MAX_BYTES:
        raise ValidationFailed(f"File exceeds the {settings.ATTACHMENT_MAX_BYTES // (1024 * 1024)} MB limit")
    content_type = mimetypes.guess_type(name)[0] or "application/octet-stream"
    return name[:255], content_type


@transaction.atomic
def add_attachment(ctx, ticket_id, upload, request=None):
    ticket = get_ticket(ctx, ticket_id)
    P.require_perm(ctx, P.TICKET_ATTACH)
    if ticket.status == "CLOSED":
        raise ValidationFailed("Closed tickets cannot receive attachments")
    name, content_type = validate_upload(upload)
    attachment = TicketAttachment(
        ticket=ticket,
        uploaded_by=ctx.user,
        original_name=name,
        content_type=content_type,
        size=upload.size,
    )
    attachment.file.save(name, upload, save=False)
    attachment.save()
    TicketEvent.objects.create(ticket=ticket, actor=ctx.user, event_type=TicketEvent.ATTACHMENT_ADDED, to_value=name)
    audit_service.record(
        ctx.org, ctx.user, "ticket.attachment_added", "ticket", ticket.pk,
        metadata={"attachment_id": attachment.pk, "name": name, "size": upload.size}, request=request,
    )
    return attachment


def get_attachment(ctx, ticket_id, attachment_id):
    ticket = get_ticket(ctx, ticket_id)
    attachment = ticket.attachments.filter(pk=attachment_id).first()
    if not attachment:
        raise NotFound("Attachment not found")
    return attachment
