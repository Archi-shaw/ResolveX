from typing import Optional

from ninja import Schema


class OrganisationUpdateSchema(Schema):
    name: Optional[str] = None
    team_size: Optional[int] = None
    allow_public_signup: Optional[bool] = None


class MemberRoleSchema(Schema):
    role: str


class MemberStatusSchema(Schema):
    is_active: bool


class InvitationCreateSchema(Schema):
    email: str
    role: str


class InvitationAcceptSchema(Schema):
    token: str
    password: str
    full_name: Optional[str] = None
