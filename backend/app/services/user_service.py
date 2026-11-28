from django.db import transaction
from django.db.models import Q

from app.core import permissions as P
from app.core.constants import ROLE_ADMIN, ROLES
from app.core.exceptions import NotFound, PermissionDenied, ValidationFailed
from app.models import Notification, OrgUser, Role
from app.services import audit_service, notification_service


def list_members(ctx, search=None, role=None, status=None):
    P.require_perm(ctx, P.USER_VIEW)
    qs = OrgUser.objects.select_related("user", "role").filter(org=ctx.org)
    if search:
        qs = qs.filter(
            Q(user__email__icontains=search) | Q(user__first_name__icontains=search) | Q(user__last_name__icontains=search)
        )
    if role:
        qs = qs.filter(role__slug=role.upper())
    if status == "active":
        qs = qs.filter(is_active=True)
    elif status == "inactive":
        qs = qs.filter(is_active=False)
    return qs.order_by("-role__level", "user__first_name", "user__email")


def get_member(ctx, member_id):
    P.require_perm(ctx, P.USER_VIEW)
    member = OrgUser.objects.select_related("user", "role").filter(org=ctx.org, pk=member_id).first()
    if not member:
        raise NotFound("Member not found")
    return member


def _ensure_not_last_admin(ctx, member):
    if member.role_slug == ROLE_ADMIN:
        admins = OrgUser.objects.filter(org=ctx.org, role__slug=ROLE_ADMIN, is_active=True).count()
        if admins <= 1:
            raise ValidationFailed("An organisation must keep at least one active admin")


@transaction.atomic
def change_role(ctx, member_id, role, request=None):
    P.require_perm(ctx, P.USER_MANAGE, "Only an admin can change roles")
    role = (role or "").upper()
    if role not in ROLES:
        raise ValidationFailed(f"Role must be one of {', '.join(ROLES)}")
    member = get_member(ctx, member_id)
    if member.user_id == ctx.user.pk:
        raise PermissionDenied("You cannot change your own role")
    if member.role_slug == role:
        return member
    if role != ROLE_ADMIN:
        _ensure_not_last_admin(ctx, member)
    old = member.role_slug
    member.role = Role.objects.get(slug=role)
    member.save(update_fields=["role"])
    audit_service.record(
        ctx.org, ctx.user, "member.role_changed", "member", member.user_id,
        before={"role": old}, after={"role": role}, metadata={"email": member.user.email}, request=request,
    )
    notification_service.notify(
        ctx.org, [member.user_id], Notification.ROLE_CHANGED,
        f"Your role in {ctx.org.name} is now {role.title()}", "", actor=ctx.user,
    )
    return member


@transaction.atomic
def set_active(ctx, member_id, active, request=None):
    P.require_perm(ctx, P.USER_MANAGE, "Only an admin can deactivate members")
    member = get_member(ctx, member_id)
    if member.user_id == ctx.user.pk:
        raise PermissionDenied("You cannot deactivate yourself")
    if member.is_active == active:
        return member
    if not active:
        _ensure_not_last_admin(ctx, member)
    member.is_active = active
    member.save(update_fields=["is_active"])
    audit_service.record(
        ctx.org, ctx.user, "member.reactivated" if active else "member.deactivated", "member", member.user_id,
        metadata={"email": member.user.email}, request=request,
    )
    return member


def update_profile(ctx, payload, request=None):
    data = payload.dict(exclude_unset=True)
    user = ctx.user
    changed = {}
    for field in ("first_name", "last_name"):
        if field in data and data[field] is not None:
            value = data[field].strip()[:150]
            if field == "first_name" and not value:
                raise ValidationFailed("First name is required")
            if getattr(user, field) != value:
                changed[field] = value
                setattr(user, field, value)
    if changed:
        user.save(update_fields=list(changed))
        audit_service.record(ctx.org, user, "user.profile_updated", "user", user.pk, after=changed, request=request)
    return user
