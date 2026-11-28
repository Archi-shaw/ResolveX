"""
Centralised role-based access control.

Every permission check in the API/service layer goes through ``has_perm`` /
``require_perm`` so the role matrix lives in exactly one place.
"""

from app.core.constants import ROLE_ADMIN, ROLE_AGENT, ROLE_LEVELS, ROLE_MANAGER, ROLE_USER
from app.core.exceptions import PermissionDenied

# Ticket permissions
TICKET_CREATE = "ticket.create"
TICKET_VIEW = "ticket.view"  # tickets the member created or is assigned to
TICKET_VIEW_ALL = "ticket.view_all"  # every ticket in the organisation
TICKET_UPDATE = "ticket.update"  # edit any ticket's fields / priority
TICKET_ASSIGN = "ticket.assign"
TICKET_WORK = "ticket.work"  # start / resolve tickets assigned to you
TICKET_RESOLVE_ANY = "ticket.resolve_any"
TICKET_CLOSE = "ticket.close"
TICKET_COMMENT = "ticket.comment"
TICKET_INTERNAL_NOTE = "ticket.internal_note"  # read and write internal notes
TICKET_ATTACH = "ticket.attach"

# Organisation / people
USER_VIEW = "user.view"
USER_MANAGE = "user.manage"
INVITATION_VIEW = "invitation.view"
INVITATION_SEND = "invitation.send"
ORG_MANAGE = "org.manage"

# Insights
ANALYTICS_VIEW = "analytics.view"
AUDIT_VIEW = "audit.view"

_USER_PERMS = {
    TICKET_CREATE,
    TICKET_VIEW,
    TICKET_COMMENT,
    TICKET_ATTACH,
}

_AGENT_PERMS = _USER_PERMS | {
    TICKET_WORK,
    TICKET_INTERNAL_NOTE,
}

_MANAGER_PERMS = _AGENT_PERMS | {
    TICKET_VIEW_ALL,
    TICKET_UPDATE,
    TICKET_ASSIGN,
    TICKET_RESOLVE_ANY,
    TICKET_CLOSE,
    USER_VIEW,
    INVITATION_VIEW,
    INVITATION_SEND,
    ANALYTICS_VIEW,
}

_ADMIN_PERMS = _MANAGER_PERMS | {
    USER_MANAGE,
    ORG_MANAGE,
    AUDIT_VIEW,
}

ROLE_PERMISSIONS = {
    ROLE_ADMIN: frozenset(_ADMIN_PERMS),
    ROLE_MANAGER: frozenset(_MANAGER_PERMS),
    ROLE_AGENT: frozenset(_AGENT_PERMS),
    ROLE_USER: frozenset(_USER_PERMS),
}


def permissions_for(role):
    return ROLE_PERMISSIONS.get(role, frozenset())


def has_perm(role, permission):
    return permission in permissions_for(role)


def require_perm(ctx, permission, message=None):
    if not has_perm(ctx.role, permission):
        raise PermissionDenied(message or "You do not have permission to perform this action")


def can_grant_role(actor_role, target_role):
    """
    Whether ``actor_role`` may invite someone as / change someone to ``target_role``.

    Admins may grant any role. Other roles with invitation rights may only grant
    roles strictly below their own, which prevents privilege escalation.
    """
    if target_role not in ROLE_LEVELS:
        return False
    if actor_role == ROLE_ADMIN:
        return True
    if not has_perm(actor_role, INVITATION_SEND):
        return False
    return ROLE_LEVELS[target_role] < ROLE_LEVELS.get(actor_role, 0)
