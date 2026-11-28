from typing import Optional
from ninja import Schema


class CreateOrganisation(Schema):
    org_name: str
    full_name: str
    org_email: str
    personal_email: str
    password: str
    org_slug: str
    team_size: Optional[int] = None


class LoginSchema(Schema):
    email: str
    password: str


class UserSignupSchema(Schema):
    full_name: str
    email: str
    password: str
    org_slug: str


class AuthResponseSchema(Schema):
    access_token: str
    refresh_token: str
    role: str
    email: str
    org_slug: str


class UserListSchema(Schema):
    id: int
    email: str
    name: str
    phone: Optional[str] = None
    role: str
    is_active: bool
    organisation: Optional[str] = None
    date_joined: str


class UserUpdateSchema(Schema):
    name: Optional[str] = None
    phone: Optional[str] = None


class UserRoleUpdateSchema(Schema):
    role: str


class ForgotPasswordSchema(Schema):
    email: str

class ResetPasswordSchema(Schema):
    uid: str
    token: str
    password: str

class GoogleAuthSchema(Schema):
    credential: str
    org_slug: str | None = None

class ChangePasswordSchema(Schema):
    current_password: str
    new_password: str


class ProfileUpdateSchema(Schema):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
