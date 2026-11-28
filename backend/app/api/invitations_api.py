from typing import Optional

from django.conf import settings
from django.http import HttpResponse
from ninja import Router

from app.api.cookies import set_auth_cookies
from app.core.pagination import paginate
from app.core.ratelimit import check_rate_limit
from app.schemas.org_schema import InvitationAcceptSchema, InvitationCreateSchema
from app.schemas.serializers import invitation_out
from app.services import invitation_service
from app.services.auth_service import AuthService

router = Router(tags=["Invitations"])


def _with_link(inv, token, email_sent):
    data = invitation_out(inv, invitation_service.effective_status(inv))
    data["email_sent"] = email_sent
    # Returned once to the inviter so the link can be shared manually if email delivery
    # is not configured. Only the hash is stored server-side.
    data["invite_url"] = invitation_service.invite_url(token)
    return data


@router.get("/")
def list_invitations_api(request, page: int = 1, page_size: int = 20, status: Optional[str] = None):
    qs = invitation_service.list_invitations(request.auth, status)
    return paginate(qs, page, page_size, lambda i: invitation_out(i, invitation_service.effective_status(i)))


@router.post("/", response={201: dict})
def create_invitation_api(request, payload: InvitationCreateSchema):
    check_rate_limit(request, "invite", limit=50, window_seconds=3600)
    inv, token, sent = invitation_service.create_invitation(request.auth, payload, request)
    return 201, _with_link(inv, token, sent)


@router.post("/{invitation_id}/resend/")
def resend_invitation_api(request, invitation_id: int):
    check_rate_limit(request, "invite", limit=50, window_seconds=3600)
    inv, token, sent = invitation_service.resend_invitation(request.auth, invitation_id, request)
    return _with_link(inv, token, sent)


@router.post("/{invitation_id}/revoke/")
def revoke_invitation_api(request, invitation_id: int):
    inv = invitation_service.revoke_invitation(request.auth, invitation_id, request)
    return invitation_out(inv)


@router.get("/lookup/", auth=None)
def lookup_invitation_api(request, token: str):
    check_rate_limit(request, "invite-lookup", limit=30, window_seconds=300)
    return invitation_service.lookup(token)


@router.post("/accept/", auth=None)
def accept_invitation_api(request, response: HttpResponse, payload: InvitationAcceptSchema):
    check_rate_limit(request, "invite-accept", limit=10, window_seconds=300)
    user, org = invitation_service.accept(payload, request)
    data, tokens = AuthService._session(user, org.slug, "Invitation accepted")
    set_auth_cookies(response, tokens)
    return data
