from ninja import Router

from app.schemas.org_schema import OrganisationUpdateSchema
from app.schemas.serializers import org_out
from app.services import organization_service
from app.services.auth_service import me_payload

router = Router(tags=["Organisations"])


@router.get("/current/")
def current_organisation(request):
    ctx = request.auth
    data = org_out(ctx.org)
    data["role"] = ctx.role
    data["member_count"] = ctx.org.members.filter(is_active=True).count()
    return data


@router.patch("/current/")
def update_current_organisation(request, payload: OrganisationUpdateSchema):
    return org_out(organization_service.update_organisation(request.auth, payload, request))


@router.get("/mine/")
def my_organisations(request):
    return me_payload(request.auth)["memberships"]
