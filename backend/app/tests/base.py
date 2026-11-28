import json

from django.contrib.auth.models import User
from django.test import Client, TestCase, override_settings

from app.models import Organisation, OrgUser, Role
from app.services.auth_service import AuthService

PASSWORD = "Str0ng-Passw0rd!"


class ApiClient:
    """Thin wrapper around Django's test client that speaks JSON like the web app does."""

    def __init__(self):
        self.client = Client()

    def _call(self, method, path, data=None, org=None, csrf=True, **extra):
        headers = {}
        if csrf:
            headers["X-Requested-With"] = "XMLHttpRequest"
        if org:
            headers["X-Organisation"] = org
        fn = getattr(self.client, method)
        if method in ("post", "patch", "put") and not extra.get("multipart"):
            return fn(path, data=json.dumps(data or {}), content_type="application/json", headers=headers)
        if extra.get("multipart"):
            return fn(path, data=data, headers=headers)
        return fn(path, data=data or {}, headers=headers)

    def get(self, path, params=None, **kw):
        return self._call("get", path, params, **kw)

    def post(self, path, data=None, **kw):
        return self._call("post", path, data, **kw)

    def patch(self, path, data=None, **kw):
        return self._call("patch", path, data, **kw)

    def upload(self, path, file, **kw):
        return self._call("post", path, {"file": file}, multipart=True, **kw)

    def login(self, email, password=PASSWORD):
        res = self.post("/api/v1/auth/login/", {"email": email, "password": password})
        assert res.status_code == 200, res.content
        return res

    @property
    def cookies(self):
        return self.client.cookies


@override_settings(
    RATE_LIMIT_ENABLED=False,
    EMAIL_BACKEND="django.core.mail.backends.locmem.EmailBackend",
    PASSWORD_HASHERS=["django.contrib.auth.hashers.MD5PasswordHasher"],
)
class ApiTestCase(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.roles = AuthService.get_or_create_default_roles()

    def make_user(self, email, name="Test"):
        return User.objects.create_user(username=email, email=email, password=PASSWORD, first_name=name)

    def make_org(self, slug, members=None):
        """members: mapping role -> list of emails. An admin is always created."""
        admin = self.make_user(f"admin@{slug}.test", "Admin")
        org = Organisation.objects.create(name=slug.title(), slug=slug, owner=admin)
        OrgUser.objects.create(user=admin, org=org, role=self.roles["ADMIN"])
        people = {"ADMIN": [admin]}
        for role, emails in (members or {}).items():
            for email in emails:
                user = self.make_user(email, email.split("@")[0].title())
                OrgUser.objects.create(user=user, org=org, role=self.roles[role])
                people.setdefault(role, []).append(user)
        return org, people

    def client_for(self, user):
        c = ApiClient()
        c.login(user.email)
        return c

    def create_ticket(self, client, title="Printer on fire", priority="HIGH", **extra):
        res = client.post("/api/v1/tickets/", {"title": title, "description": "Details", "priority": priority, **extra})
        self.assertEqual(res.status_code, 201, res.content)
        return res.json()["id"]
