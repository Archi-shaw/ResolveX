"""Output serializers shared by the API routers."""


def user_brief(user):
    if not user:
        return None
    return {
        "id": user.pk,
        "email": user.email,
        "name": (user.get_full_name() or user.first_name or user.email).strip(),
    }


def org_out(org):
    return {
        "id": org.pk,
        "name": org.name,
        "slug": org.slug,
        "team_size": org.team_size,
        "allow_public_signup": org.allow_public_signup,
        "owner": user_brief(org.owner),
        "created_at": org.created_at,
    }


def member_out(m):
    return {
        "id": m.pk,
        "user": user_brief(m.user),
        "role": m.role_slug,
        "is_active": m.is_active,
        "joined_at": m.joined_at,
        "last_login": m.user.last_login,
    }


def ticket_out(t):
    resolution = t.resolution_time
    return {
        "id": t.pk,
        "title": t.title,
        "description": t.description,
        "priority": t.priority,
        "status": t.status,
        "created_by": user_brief(t.created_by),
        "assigned_to": user_brief(t.assigned_to),
        "due_date": t.due_date,
        "assigned_at": t.assigned_at,
        "started_at": t.started_at,
        "resolved_at": t.resolved_at,
        "closed_at": t.closed_at,
        "created_at": t.created_at,
        "updated_at": t.updated_at,
        "duration_seconds": int(t.duration.total_seconds()),
        "resolution_seconds": int(resolution.total_seconds()) if resolution else None,
        "comment_count": getattr(t, "comment_count", None),
    }


def comment_out(c):
    return {
        "id": c.pk,
        "message": c.message,
        "is_internal": c.is_internal,
        "author": user_brief(c.user),
        "created_at": c.created_at,
    }


def event_out(e):
    return {
        "id": e.pk,
        "event_type": e.event_type,
        "from_value": e.from_value,
        "to_value": e.to_value,
        "actor": user_brief(e.actor),
        "created_at": e.created_at,
    }


def attachment_out(a):
    return {
        "id": a.pk,
        "name": a.original_name,
        "content_type": a.content_type,
        "size": a.size,
        "uploaded_by": user_brief(a.uploaded_by),
        "created_at": a.created_at,
        "download_url": f"/api/v1/tickets/{a.ticket_id}/attachments/{a.pk}/download/",
    }


def invitation_out(inv, status=None):
    return {
        "id": inv.pk,
        "email": inv.email,
        "role": inv.role.slug,
        "status": status or inv.status,
        "invited_by": user_brief(inv.invited_by),
        "expires_at": inv.expires_at,
        "accepted_at": inv.accepted_at,
        "revoked_at": inv.revoked_at,
        "last_sent_at": inv.last_sent_at,
        "send_count": inv.send_count,
        "created_at": inv.created_at,
    }


def notification_out(n):
    return {
        "id": n.pk,
        "type": n.type,
        "title": n.title,
        "message": n.message,
        "ticket_id": n.ticket_id,
        "actor": user_brief(n.actor),
        "is_read": n.is_read,
        "read_at": n.read_at,
        "created_at": n.created_at,
    }


def audit_out(a):
    return {
        "id": a.pk,
        "action": a.action,
        "resource_type": a.resource_type,
        "resource_id": a.resource_id,
        "actor": user_brief(a.actor) or ({"id": None, "email": a.actor_email, "name": a.actor_email} if a.actor_email else None),
        "before": a.before,
        "after": a.after,
        "metadata": a.metadata,
        "ip_address": a.ip_address,
        "created_at": a.created_at,
    }
