from django.utils import timezone

from app.models import Notification, OrgUser


def notify(org, recipients, type, title, message="", ticket=None, actor=None):
    """Create one notification per distinct recipient, skipping the actor and non-members."""
    ids = {getattr(r, "pk", r) for r in recipients if r is not None}
    if actor is not None:
        ids.discard(actor.pk)
    if not ids:
        return []
    member_ids = set(
        OrgUser.objects.filter(org=org, user_id__in=ids, is_active=True).values_list("user_id", flat=True)
    )
    notes = [
        Notification(
            organisation=org,
            recipient_id=uid,
            actor=actor,
            type=type,
            title=title,
            message=message,
            ticket=ticket,
        )
        for uid in sorted(member_ids)
    ]
    return Notification.objects.bulk_create(notes)


def staff_ids(org, roles=("ADMIN", "MANAGER")):
    return list(
        OrgUser.objects.filter(org=org, is_active=True, role__slug__in=roles).values_list("user_id", flat=True)
    )


def _scoped(ctx):
    return Notification.objects.filter(organisation=ctx.org, recipient=ctx.user)


def list_notifications(ctx, unread_only=False):
    qs = _scoped(ctx).select_related("actor", "ticket")
    if unread_only:
        qs = qs.filter(is_read=False)
    return qs


def unread_count(ctx):
    return _scoped(ctx).filter(is_read=False).count()


def mark_read(ctx, notification_id):
    from app.core.exceptions import NotFound

    note = _scoped(ctx).filter(pk=notification_id).first()
    if not note:
        raise NotFound("Notification not found")
    if not note.is_read:
        note.is_read = True
        note.read_at = timezone.now()
        note.save(update_fields=["is_read", "read_at"])
    return note


def mark_all_read(ctx):
    return _scoped(ctx).filter(is_read=False).update(is_read=True, read_at=timezone.now())
