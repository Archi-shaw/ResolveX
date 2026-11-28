from typing import Optional

from ninja import Router

from app.core.pagination import paginate
from app.schemas.auth_schema import ProfileUpdateSchema
from app.schemas.org_schema import MemberRoleSchema, MemberStatusSchema
from app.schemas.serializers import member_out
from app.services import user_service
from app.services.auth_service import me_payload

router = Router(tags=["Users"])


@router.get("/")
def list_members_api(
    request,
    page: int = 1,
    page_size: int = 20,
    search: Optional[str] = None,
    role: Optional[str] = None,
    status: Optional[str] = None,
):
    qs = user_service.list_members(request.auth, search, role, status)
    return paginate(qs, page, page_size, member_out)


@router.patch("/me/")
def update_me_api(request, payload: ProfileUpdateSchema):
    user_service.update_profile(request.auth, payload, request)
    return me_payload(request.auth)


@router.get("/{member_id}/")
def get_member_api(request, member_id: int):
    return member_out(user_service.get_member(request.auth, member_id))


@router.patch("/{member_id}/role/")
def change_role_api(request, member_id: int, payload: MemberRoleSchema):
    return member_out(user_service.change_role(request.auth, member_id, payload.role, request))


@router.patch("/{member_id}/status/")
def change_status_api(request, member_id: int, payload: MemberStatusSchema):
    return member_out(user_service.set_active(request.auth, member_id, payload.is_active, request))
