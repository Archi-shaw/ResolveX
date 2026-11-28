import hashlib
import logging
import secrets
from datetime import timedelta

from django.conf import settings
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.core.mail import send_mail
from django.db import IntegrityError, transaction
from django.utils import timezone

from app.core import permissions as P
from app.core.exceptions import Conflict, NotAuthenticated, NotFound, PermissionDenied, ValidationFailed
from app.models import Invitation, Notification, OrgUser, Role
from app.services import audit_service, notification_service
from app.services.auth_service import check_password_strength, normalize_email

logger = logging.getLogger("resolvex.invitations")


def hash_token(token):
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def _new_token():
    return secrets.token_urlsafe(32)


def invite_url(token):
    return f"{settings.FRONTEND_URL}/accept-invite?token={token}"


def effective_status(inv):
    if inv.status == Invitation.PENDING and inv.expires_at <= timezone.now():
        return Invitation.EXPIRED
    return inv.status


def _expire_if_needed(inv):
    if inv.status == Invitation.PENDING and inv.expires_at <= timezone.now():
        inv.status = Invitation.EXPIRED
        inv.save(update_fields=["status"])
    return inv


def _send_email(inv, token, org, inviter):
    url = invite_url(token)
    try:
        send_mail(
            f"You're invited to join {org.name} on ResolveX",
            f"{inviter.get_full_name() or inviter.email} invited you to join {org.name} as {inv.role.name}.\n\n"
            f"Accept the invitation: {url}\n\n"
            f"This link expires on {inv.expires_at:%d %b %Y %H:%M} UTC.",
            settings.DEFAULT_FROM_EMAIL,
            [inv.email],
            fail_silently=False,
        )
        return True
    except Exception:
        logger.exception("Invitation email failed for invitation %s", inv.pk)
        return False


def _scoped(ctx):
    return Invitation.objects.filter(organisation=ctx.org).select_related("role", "invited_by")


def list_invitations(ctx, status=None):
    P.require_perm(ctx, P.INVITATION_VIEW)
    qs = _scoped(ctx)
    now = timezone.now()
    if status:
        status = status.upper()
        if status == Invitation.EXPIRED:
            qs = qs.filter(status=Invitation.EXPIRED) | qs.filter(status=Invitation.PENDING, expires_at__lte=now)
        elif status == Invitation.PENDING:
            qs = qs.filter(status=Invitation.PENDING, expires_at__gt=now)
        else:
            qs = qs.filter(status=status)
    return qs.order_by("-created_at")


def _get(ctx, invitation_id):
    inv = _scoped(ctx).filter(pk=invitation_id).first()
    if not inv:
        raise NotFound("Invitation not found")
    return inv


@transaction.atomic
def create_invitation(ctx, payload, request=None):
    P.require_perm(ctx, P.INVITATION_SEND)
    email = normalize_email(payload.email)
    role_slug = (payload.role or "").upper()
    if not P.can_grant_role(ctx.role, role_slug):
        raise PermissionDenied(f"You cannot invite members with the {role_slug or 'given'} role")
    if OrgUser.objects.filter(org=ctx.org, user__email__iexact=email).exists():
        raise Conflict("This person is already a member of the organisation")

    # Expire stale pending invitations so the unique constraint allows a new one.
    Invitation.objects.filter(
        organisation=ctx.org, email__iexact=email, status=Invitation.PENDING, expires_at__lte=timezone.now()
    ).update(status=Invitation.EXPIRED)
    if Invitation.objects.filter(organisation=ctx.org, email__iexact=email, status=Invitation.PENDING).exists():
        raise Conflict("A pending invitation already exists for this email. Resend it instead.")

    token = _new_token()
    now = timezone.now()
    try:
        with transaction.atomic():
            inv = Invitation.objects.create(
                organisation=ctx.org,
                email=email,
                role=Role.objects.get(slug=role_slug),
                token_hash=hash_token(token),
                invited_by=ctx.user,
                expires_at=now + timedelta(days=settings.INVITATION_EXPIRY_DAYS),
                last_sent_at=now,
            )
    except IntegrityError:
        raise Conflict("A pending invitation already exists for this email")

    email_sent = _send_email(inv, token, ctx.org, ctx.user)
    audit_service.record(
        ctx.org, ctx.user, "invitation.sent", "invitation", inv.pk,
        after={"email": email, "role": role_slug}, metadata={"email_sent": email_sent}, request=request,
    )
    return inv, token, email_sent


@transaction.atomic
def resend_invitation(ctx, invitation_id, request=None):
    P.require_perm(ctx, P.INVITATION_SEND)
    inv = _expire_if_needed(_get(ctx, invitation_id))
    if inv.status not in (Invitation.PENDING, Invitation.EXPIRED):
        raise ValidationFailed(f"A {inv.status.lower()} invitation cannot be resent")
    if not P.can_grant_role(ctx.role, inv.role.slug):
        raise PermissionDenied("You cannot resend an invitation for this role")
    if OrgUser.objects.filter(org=ctx.org, user__email__iexact=inv.email).exists():
        raise Conflict("This person is already a member of the organisation")
    if inv.status == Invitation.EXPIRED and Invitation.objects.filter(
        organisation=ctx.org, email__iexact=inv.email, status=Invitation.PENDING
    ).exclude(pk=inv.pk).exists():
        raise Conflict("Another pending invitation already exists for this email")

    token = _new_token()
    now = timezone.now()
    inv.token_hash = hash_token(token)  # old link stops working immediately
    inv.status = Invitation.PENDING
    inv.expires_at = now + timedelta(days=settings.INVITATION_EXPIRY_DAYS)
    inv.last_sent_at = now
    inv.send_count += 1
    inv.save()
    email_sent = _send_email(inv, token, ctx.org, ctx.user)
    audit_service.record(
        ctx.org, ctx.user, "invitation.resent", "invitation", inv.pk,
        metadata={"email": inv.email, "email_sent": email_sent}, request=request,
    )
    return inv, token, email_sent


@transaction.atomic
def revoke_invitation(ctx, invitation_id, request=None):
    P.require_perm(ctx, P.INVITATION_SEND)
    inv = _expire_if_needed(_get(ctx, invitation_id))
    if inv.status != Invitation.PENDING:
        raise ValidationFailed(f"Only pending invitations can be revoked (this one is {inv.status.lower()})")
    if not P.can_grant_role(ctx.role, inv.role.slug):
        raise PermissionDenied("You cannot revoke an invitation for this role")
    inv.status = Invitation.REVOKED
    inv.revoked_at = timezone.now()
    inv.save(update_fields=["status", "revoked_at"])
    audit_service.record(ctx.org, ctx.user, "invitation.revoked", "invitation", inv.pk, metadata={"email": inv.email}, request=request)
    return inv


def _by_token(token, lock=False):
    if not token or len(token) > 200:
        raise NotFound("Invitation not found")
    qs = Invitation.objects.select_related("organisation", "role", "invited_by")
    if lock:
        qs = qs.select_for_update(of=("self",))
    inv = qs.filter(token_hash=hash_token(token)).first()
    if not inv:
        raise NotFound("Invitation not found")
    return inv


def lookup(token):
    inv = _by_token(token)
    status = effective_status(inv)
    return {
        "organisation": inv.organisation.name,
        "organisation_slug": inv.organisation.slug,
        "email": inv.email,
        "role": inv.role.slug,
        "status": status,
        "expires_at": inv.expires_at,
        "invited_by": inv.invited_by.get_full_name() or inv.invited_by.email if inv.invited_by else None,
        "account_exists": User.objects.filter(email__iexact=inv.email).exists(),
    }


def accept(payload, request=None):
    # Persist the EXPIRED status even though the acceptance itself is rejected.
    _expire_if_needed(_by_token(payload.token))
    return _accept(payload, request)


@transaction.atomic
def _accept(payload, request=None):
    inv = _by_token(payload.token, lock=True)
    if inv.status != Invitation.PENDING or inv.expires_at <= timezone.now():
        raise ValidationFailed(f"This invitation is {inv.status.lower()} and can no longer be used", code="invitation_unusable")

    org = inv.organisation
    user = User.objects.filter(email__iexact=inv.email).first()
    if user:
        # Existing account: prove ownership with the account password.
        if not authenticate(username=user.username, password=payload.password):
            raise NotAuthenticated("Incorrect password for the existing account", code="invalid_credentials")
    else:
        full_name = (payload.full_name or "").strip()
        if not full_name:
            raise ValidationFailed("Full name is required")
        candidate = User(username=inv.email, email=inv.email, first_name=full_name)
        check_password_strength(payload.password, candidate)
        user = User.objects.create_user(username=inv.email, email=inv.email, password=payload.password, first_name=full_name)

    membership, created = OrgUser.objects.get_or_create(user=user, org=org, defaults={"role": inv.role})
    if not created:
        raise Conflict("You are already a member of this organisation")

    # Role always comes from the stored invitation, never from the request.
    inv.status = Invitation.ACCEPTED
    inv.accepted_at = timezone.now()
    inv.accepted_by = user
    inv.save(update_fields=["status", "accepted_at", "accepted_by"])

    audit_service.record(
        org, user, "invitation.accepted", "invitation", inv.pk,
        after={"email": inv.email, "role": inv.role.slug}, request=request,
    )
    audit_service.record(org, user, "member.joined", "member", user.pk, after={"role": inv.role.slug, "via": "invitation"}, request=request)
    notification_service.notify(
        org, [inv.invited_by_id], Notification.INVITATION_ACCEPTED,
        f"{inv.email} accepted your invitation", f"Joined as {inv.role.name}", actor=user,
    )
    return user, org
