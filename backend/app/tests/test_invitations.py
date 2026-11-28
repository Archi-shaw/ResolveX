from datetime import timedelta

from django.core import mail
from django.utils import timezone

from app.models import Invitation, OrgUser
from app.tests.base import PASSWORD, ApiClient, ApiTestCase


def token_from_mail(message):
    line = [l for l in message.body.splitlines() if "accept-invite?token=" in l][0]
    return line.split("token=", 1)[1].strip()


class InvitationTests(ApiTestCase):
    def setUp(self):
        self.org, self.p = self.make_org("inv", {"MANAGER": ["m@inv.test"], "AGENT": ["a@inv.test"]})
        self.admin = self.client_for(self.p["ADMIN"][0])
        self.manager = self.client_for(self.p["MANAGER"][0])
        self.agent = self.client_for(self.p["AGENT"][0])

    def invite(self, client, email, role):
        return client.post("/api/v1/invitations/", {"email": email, "role": role})

    def test_invite_and_accept_new_user(self):
        res = self.invite(self.admin, "New.Manager@Inv.test", "MANAGER")
        self.assertEqual(res.status_code, 201, res.content)
        body = res.json()
        self.assertEqual(body["status"], "PENDING")
        self.assertTrue(body["email_sent"])
        self.assertEqual(len(mail.outbox), 1)
        token = token_from_mail(mail.outbox[0])
        self.assertIn(token, body["invite_url"])

        inv = Invitation.objects.get(pk=body["id"])
        self.assertNotEqual(inv.token_hash, token)  # only the hash is stored
        self.assertAlmostEqual((inv.expires_at - timezone.now()).days, 6, delta=1)

        anon = ApiClient()
        info = anon.get("/api/v1/invitations/lookup/", {"token": token}).json()
        self.assertEqual((info["email"], info["role"], info["status"], info["account_exists"]), ("new.manager@inv.test", "MANAGER", "PENDING", False))

        res = anon.post("/api/v1/invitations/accept/", {"token": token, "password": PASSWORD, "full_name": "New Manager"})
        self.assertEqual(res.status_code, 200, res.content)
        self.assertEqual(res.json()["res"]["role"], "MANAGER")
        self.assertEqual(anon.get("/api/v1/auth/me/").json()["organisation"]["slug"], "inv")

        again = ApiClient().post("/api/v1/invitations/accept/", {"token": token, "password": PASSWORD, "full_name": "x"})
        self.assertEqual(again.status_code, 400)

    def test_existing_account_must_prove_password(self):
        other_org, other = self.make_org("other")
        email = other["ADMIN"][0].email
        res = self.invite(self.admin, email, "AGENT")
        token = token_from_mail(mail.outbox[0])
        info = ApiClient().get("/api/v1/invitations/lookup/", {"token": token}).json()
        self.assertTrue(info["account_exists"])
        bad = ApiClient().post("/api/v1/invitations/accept/", {"token": token, "password": "wrong"})
        self.assertEqual(bad.status_code, 401)
        ok = ApiClient().post("/api/v1/invitations/accept/", {"token": token, "password": PASSWORD})
        self.assertEqual(ok.status_code, 200, ok.content)
        self.assertEqual(OrgUser.objects.filter(user=other["ADMIN"][0]).count(), 2)

    def test_role_escalation_prevented(self):
        self.assertEqual(self.invite(self.manager, "x@inv.test", "ADMIN").status_code, 403)
        self.assertEqual(self.invite(self.manager, "x@inv.test", "MANAGER").status_code, 403)
        self.assertEqual(self.invite(self.manager, "x@inv.test", "AGENT").status_code, 201)
        self.assertEqual(self.invite(self.agent, "y@inv.test", "USER").status_code, 403)
        self.assertEqual(self.invite(self.admin, "z@inv.test", "OWNER").status_code, 403)

        # Role in the accept payload is ignored: it always comes from the invitation.
        token = token_from_mail(mail.outbox[-1])
        res = ApiClient().post(
            "/api/v1/invitations/accept/", {"token": token, "password": PASSWORD, "full_name": "X", "role": "ADMIN"}
        )
        self.assertEqual(res.json()["res"]["role"], "AGENT")

    def test_duplicates_and_existing_members(self):
        self.assertEqual(self.invite(self.admin, "dup@inv.test", "AGENT").status_code, 201)
        self.assertEqual(self.invite(self.admin, "DUP@inv.test", "AGENT").status_code, 409)
        self.assertEqual(self.invite(self.admin, "a@inv.test", "AGENT").status_code, 409)
        self.assertEqual(self.invite(self.admin, "not-an-email", "AGENT").status_code, 400)

    def test_expired_invitation_cannot_be_used_but_can_be_resent(self):
        res = self.invite(self.admin, "late@inv.test", "AGENT")
        token = token_from_mail(mail.outbox[0])
        Invitation.objects.filter(pk=res.json()["id"]).update(expires_at=timezone.now() - timedelta(minutes=1))
        self.assertEqual(ApiClient().get("/api/v1/invitations/lookup/", {"token": token}).json()["status"], "EXPIRED")
        acc = ApiClient().post("/api/v1/invitations/accept/", {"token": token, "password": PASSWORD, "full_name": "L"})
        self.assertEqual(acc.status_code, 400)
        self.assertEqual(Invitation.objects.get(pk=res.json()["id"]).status, "EXPIRED")
        listed = self.admin.get("/api/v1/invitations/", {"status": "EXPIRED"}).json()
        self.assertEqual(listed["count"], 1)

        resent = self.admin.post(f"/api/v1/invitations/{res.json()['id']}/resend/")
        self.assertEqual(resent.status_code, 200)
        self.assertEqual(resent.json()["status"], "PENDING")
        self.assertEqual(resent.json()["send_count"], 2)
        new_token = token_from_mail(mail.outbox[-1])
        self.assertNotEqual(new_token, token)
        # Old token is dead, new one works.
        self.assertEqual(ApiClient().get("/api/v1/invitations/lookup/", {"token": token}).status_code, 404)
        ok = ApiClient().post("/api/v1/invitations/accept/", {"token": new_token, "password": PASSWORD, "full_name": "L"})
        self.assertEqual(ok.status_code, 200)

    def test_revoke(self):
        res = self.invite(self.admin, "rev@inv.test", "USER")
        token = token_from_mail(mail.outbox[0])
        inv_id = res.json()["id"]
        self.assertEqual(self.agent.post(f"/api/v1/invitations/{inv_id}/revoke/").status_code, 403)
        self.assertEqual(self.admin.post(f"/api/v1/invitations/{inv_id}/revoke/").json()["status"], "REVOKED")
        self.assertEqual(self.admin.post(f"/api/v1/invitations/{inv_id}/revoke/").status_code, 400)
        self.assertEqual(self.admin.post(f"/api/v1/invitations/{inv_id}/resend/").status_code, 400)
        acc = ApiClient().post("/api/v1/invitations/accept/", {"token": token, "password": PASSWORD, "full_name": "R"})
        self.assertEqual(acc.status_code, 400)

    def test_manager_cannot_revoke_admin_invites(self):
        res = self.invite(self.admin, "boss@inv.test", "ADMIN")
        self.assertEqual(self.manager.post(f"/api/v1/invitations/{res.json()['id']}/revoke/").status_code, 403)

    def test_invalid_token(self):
        self.assertEqual(ApiClient().get("/api/v1/invitations/lookup/", {"token": "nope"}).status_code, 404)
        res = ApiClient().post("/api/v1/invitations/accept/", {"token": "nope", "password": PASSWORD})
        self.assertEqual(res.status_code, 404)

    def test_weak_password_on_accept(self):
        self.invite(self.admin, "weak@inv.test", "USER")
        token = token_from_mail(mail.outbox[0])
        res = ApiClient().post("/api/v1/invitations/accept/", {"token": token, "password": "123", "full_name": "W"})
        self.assertEqual(res.status_code, 400)
        self.assertEqual(Invitation.objects.get(email="weak@inv.test").status, "PENDING")
