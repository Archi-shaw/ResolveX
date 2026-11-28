from django.db import transaction

from app.core import permissions as P
from app.core.exceptions import ValidationFailed
from app.models import Organisation
from app.services import audit_service


@transaction.atomic
def update_organisation(ctx, payload, request=None):
    P.require_perm(ctx, P.ORG_MANAGE, "Only an admin can change organisation settings")
    org = Organisation.objects.select_for_update().get(pk=ctx.org.pk)
    data = payload.dict(exclude_unset=True)
    before, after = {}, {}
    if "name" in data:
        name = (data["name"] or "").strip()
        if not name:
            raise ValidationFailed("Organisation name is required")
        data["name"] = name[:255]
    if "team_size" in data and data["team_size"] is not None and data["team_size"] < 1:
        raise ValidationFailed("Team size must be a positive number")
    for field in ("name", "team_size", "allow_public_signup"):
        if field in data and getattr(org, field) != data[field]:
            before[field] = getattr(org, field)
            after[field] = data[field]
            setattr(org, field, data[field])
    if after:
        org.save()
        audit_service.record(org, ctx.user, "org.updated", "organisation", org.pk, before=before, after=after, request=request)
    return org
