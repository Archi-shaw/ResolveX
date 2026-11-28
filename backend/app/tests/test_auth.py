from django.core import mail
from django.test import override_settings

from app.models import AuditLog, Organisation, OrgUser
from app.tests.base import PASSWORD, ApiClient, ApiTestCase

ORG_PAYLOAD = {
    "org_name": "Acme Support",
    "full_name": "Ada Admin",
    "org_email": "support@acme.test",
    "personal_email": "Ada@Acme.test",
    "password": PASSWORD,
    "org_slug": "acme",
    "team_size": 12,
}


class AuthFlowTests(ApiTestCase):
    def test_create_org_sets_httponly_cookies_and_no_tokens_in_body(self):
        c = ApiClient()
        res = c.post("/api/v1/auth/create-org/", ORG_PAYLOAD)
        self.assertEqual(res.status_code, 200, res.content)
        body = res.json()
        self.assertEqual(body["res"]["role"], "ADMIN")
        self.assertEqual(body["res"]["email"], "ada@acme.test")
        self.assertNotIn("access", body["res"])
        self.assertTrue(res.cookies["access_token"]["httponly"])
        self.assertTrue(res.cookies["refresh_token"]["httponly"])
        self.assertEqual(res.cookies["refresh_token"]["path"], "/api/v1/auth/")
        org = Organisation.objects.get(slug="acme")
        self.assertEqual(org.owner.email, "ada@acme.test")
        self.assertTrue(AuditLog.objects.filter(organisation=org, action="org.created").exists())

        me = c.get("/api/v1/auth/me/").json()
        self.assertEqual(me["organisation"]["slug"], "acme")
        self.assertIn("audit.view", me["permissions"])

    def test_duplicate_org_slug_and_email_rejected(self):
        ApiClient().post("/api/v1/auth/create-org/", ORG_PAYLOAD)
        res = ApiClient().post("/api/v1/auth/create-org/", {**ORG_PAYLOAD, "personal_email": "other@acme.test"})
        self.assertEqual(res.status_code, 409)
        res = ApiClient().post("/api/v1/auth/create-org/", {**ORG_PAYLOAD, "org_slug": "acme-2"})
        self.assertEqual(res.status_code, 409)

    def test_weak_password_and_bad_slug_rejected(self):
        res = ApiClient().post("/api/v1/auth/create-org/", {**ORG_PAYLOAD, "password": "123"})
        self.assertEqual(res.status_code, 400)
        res = ApiClient().post("/api/v1/auth/create-org/", {**ORG_PAYLOAD, "org_slug": "Bad Slug!"})
        self.assertEqual(res.status_code, 400)

    def test_login_logout_and_protected_endpoints(self):
        org, people = self.make_org("globex")
        anon = ApiClient()
        self.assertEqual(anon.get("/api/v1/tickets/").status_code, 401)
        self.assertEqual(anon.get("/api/v1/auth/me/").status_code, 401)

        bad = anon.post("/api/v1/auth/login/", {"email": people["ADMIN"][0].email, "password": "wrong"})
        self.assertEqual(bad.status_code, 401)
        self.assertEqual(bad.json()["code"], "invalid_credentials")
        self.assertTrue(AuditLog.objects.filter(organisation=org, action="auth.login_failed").exists())

        c = self.client_for(people["ADMIN"][0])
        self.assertEqual(c.get("/api/v1/auth/me/").status_code, 200)
        self.assertTrue(AuditLog.objects.filter(organisation=org, action="auth.login").exists())

        out = c.post("/api/v1/auth/logout/")
        self.assertEqual(out.status_code, 200)
        self.assertEqual(c.get("/api/v1/auth/me/").status_code, 401)

    def test_bearer_header_authentication(self):
        from app.services.auth_service import AuthService

        org, people = self.make_org("initech")
        tokens = AuthService.generate_tokens(people["ADMIN"][0])
        res = self.client.get("/api/v1/auth/me/", headers={"Authorization": f"Bearer {tokens['access']}"})
        self.assertEqual(res.status_code, 200)
        res = self.client.get("/api/v1/auth/me/", headers={"Authorization": "Bearer garbage"})
        self.assertEqual(res.status_code, 401)

    def test_refresh_rotates_and_blacklists_old_token(self):
        org, people = self.make_org("hooli")
        c = self.client_for(people["ADMIN"][0])
        old_refresh = c.cookies["refresh_token"].value
        res = c.post("/api/v1/auth/refresh/")
        self.assertEqual(res.status_code, 200)
        new_refresh = c.cookies["refresh_token"].value
        self.assertNotEqual(old_refresh, new_refresh)

        replay = ApiClient()
        replay.cookies["refresh_token"] = old_refresh
        self.assertEqual(replay.post("/api/v1/auth/refresh/").status_code, 401)

        self.assertEqual(ApiClient().post("/api/v1/auth/refresh/").status_code, 401)

    def test_cookie_auth_requires_csrf_header_for_unsafe_methods(self):
        org, people = self.make_org("umbrella")
        c = self.client_for(people["ADMIN"][0])
        res = c.post("/api/v1/tickets/", {"title": "x", "description": "y"}, csrf=False)
        self.assertEqual(res.status_code, 403)
        self.assertEqual(res.json()["code"], "csrf_failed")
        # Safe methods still work without the header.
        self.assertEqual(c.get("/api/v1/tickets/", csrf=False).status_code, 200)

    def test_inactive_membership_cannot_login(self):
        org, people = self.make_org("wayne", {"AGENT": ["a@wayne.test"]})
        agent = people["AGENT"][0]
        OrgUser.objects.filter(user=agent).update(is_active=False)
        res = ApiClient().post("/api/v1/auth/login/", {"email": agent.email, "password": PASSWORD})
        self.assertEqual(res.status_code, 403)

    def test_self_signup_is_user_role_and_respects_invite_only(self):
        org, _ = self.make_org("stark")
        res = ApiClient().post(
            "/api/v1/auth/register-user/",
            {"full_name": "Cus Tomer", "email": "c@cust.test", "password": PASSWORD, "org_slug": "stark"},
        )
        self.assertEqual(res.status_code, 200, res.content)
        self.assertEqual(res.json()["res"]["role"], "USER")

        org.allow_public_signup = False
        org.save()
        res = ApiClient().post(
            "/api/v1/auth/register-user/",
            {"full_name": "Other", "email": "o@cust.test", "password": PASSWORD, "org_slug": "stark"},
        )
        self.assertEqual(res.status_code, 403)

    def test_password_reset_flow_and_no_enumeration(self):
        org, people = self.make_org("tyrell")
        anon = ApiClient()
        unknown = anon.post("/api/v1/auth/forgot-password/", {"email": "nobody@x.test"})
        known = anon.post("/api/v1/auth/forgot-password/", {"email": people["ADMIN"][0].email})
        self.assertEqual(unknown.json(), known.json())
        self.assertEqual(len(mail.outbox), 1)
        link = [line for line in mail.outbox[0].body.splitlines() if "reset-password" in line][0]
        query = link.split("?", 1)[1]
        params = dict(p.split("=", 1) for p in query.split("&"))
        res = anon.post("/api/v1/auth/reset-password/", {"uid": params["uid"], "token": params["token"], "password": "N3w-Secure-Pass!"})
        self.assertEqual(res.status_code, 200, res.content)
        ApiClient().login(people["ADMIN"][0].email, "N3w-Secure-Pass!")
        # Token is single-use.
        res = anon.post("/api/v1/auth/reset-password/", {"uid": params["uid"], "token": params["token"], "password": "An0ther-Pass!"})
        self.assertEqual(res.status_code, 400)

    def test_change_password(self):
        org, people = self.make_org("oscorp")
        c = self.client_for(people["ADMIN"][0])
        bad = c.post("/api/v1/auth/change-password/", {"current_password": "nope", "new_password": "N3w-Secure-Pass!"})
        self.assertEqual(bad.status_code, 400)
        ok = c.post("/api/v1/auth/change-password/", {"current_password": PASSWORD, "new_password": "N3w-Secure-Pass!"})
        self.assertEqual(ok.status_code, 200)
        ApiClient().login(people["ADMIN"][0].email, "N3w-Secure-Pass!")

    @override_settings(RATE_LIMIT_ENABLED=True)
    def test_login_rate_limited(self):
        from django.core.cache import cache

        cache.clear()
        anon = ApiClient()
        codes = [anon.post("/api/v1/auth/login/", {"email": "x@y.test", "password": "bad"}).status_code for _ in range(12)]
        self.assertIn(429, codes)
        cache.clear()

    def test_google_auth_not_configured(self):
        with self.settings(GOOGLE_CLIENT_ID=None):
            res = ApiClient().post("/api/v1/auth/google/", {"credential": "x"})
        self.assertEqual(res.status_code, 400)
        self.assertEqual(res.json()["code"], "google_not_configured")

    def test_health(self):
        res = self.client.get("/api/v1/health/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["database"], True)
