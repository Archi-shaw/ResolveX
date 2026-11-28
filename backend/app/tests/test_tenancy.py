from django.core.files.uploadedfile import SimpleUploadedFile

from app.models import OrgUser
from app.tests.base import ApiTestCase


class TenantIsolationTests(ApiTestCase):
    """A member of organisation A must never read or change organisation B's data."""

    def setUp(self):
        self.org_a, self.a = self.make_org("alpha", {"MANAGER": ["m@alpha.test"], "AGENT": ["ag@alpha.test"], "USER": ["u@alpha.test"]})
        self.org_b, self.b = self.make_org("beta", {"AGENT": ["ag@beta.test"], "USER": ["u@beta.test"]})
        self.admin_a = self.client_for(self.a["ADMIN"][0])
        self.admin_b = self.client_for(self.b["ADMIN"][0])
        self.ticket_b = self.create_ticket(self.client_for(self.b["USER"][0]), "Beta secret")
        res = self.admin_b.post(f"/api/v1/tickets/{self.ticket_b}/attachments/", {"file": SimpleUploadedFile("s.txt", b"secret")}, multipart=True)
        self.assertEqual(res.status_code, 201, res.content)
        self.attachment_b = res.json()["id"]
        inv = self.admin_b.post("/api/v1/invitations/", {"email": "new@beta.test", "role": "AGENT"})
        self.invitation_b = inv.json()["id"]

    def test_ticket_list_and_detail_are_scoped(self):
        self.create_ticket(self.admin_a, "Alpha ticket")
        titles = [t["title"] for t in self.admin_a.get("/api/v1/tickets/").json()["items"]]
        self.assertEqual(titles, ["Alpha ticket"])
        self.assertEqual(self.admin_a.get(f"/api/v1/tickets/{self.ticket_b}/").status_code, 404)

    def test_cannot_mutate_other_tenant_ticket(self):
        t = self.ticket_b
        agent_b = self.b["AGENT"][0].pk
        cases = [
            self.admin_a.patch(f"/api/v1/tickets/{t}/", {"title": "pwned"}),
            self.admin_a.post(f"/api/v1/tickets/{t}/assign/", {"assigned_to": agent_b}),
            self.admin_a.post(f"/api/v1/tickets/{t}/start/"),
            self.admin_a.post(f"/api/v1/tickets/{t}/resolve/"),
            self.admin_a.post(f"/api/v1/tickets/{t}/close/"),
            self.admin_a.post(f"/api/v1/tickets/{t}/comments/", {"message": "hi"}),
            self.admin_a.get(f"/api/v1/tickets/{t}/comments/"),
            self.admin_a.get(f"/api/v1/tickets/{t}/activity/"),
            self.admin_a.get(f"/api/v1/tickets/{t}/attachments/"),
            self.admin_a.get(f"/api/v1/tickets/{t}/attachments/{self.attachment_b}/download/"),
            self.admin_a.upload(f"/api/v1/tickets/{t}/attachments/", SimpleUploadedFile("x.txt", b"x")),
        ]
        for res in cases:
            self.assertEqual(res.status_code, 404, res.content)

    def test_cannot_assign_to_member_of_other_org(self):
        ticket_a = self.create_ticket(self.admin_a)
        res = self.admin_a.post(f"/api/v1/tickets/{ticket_a}/assign/", {"assigned_to": self.b["AGENT"][0].pk})
        self.assertEqual(res.status_code, 400)

    def test_members_are_scoped(self):
        emails = {m["user"]["email"] for m in self.admin_a.get("/api/v1/users/").json()["items"]}
        self.assertNotIn("ag@beta.test", emails)
        member_b = OrgUser.objects.get(user=self.b["AGENT"][0]).pk
        self.assertEqual(self.admin_a.get(f"/api/v1/users/{member_b}/").status_code, 404)
        self.assertEqual(self.admin_a.patch(f"/api/v1/users/{member_b}/role/", {"role": "ADMIN"}).status_code, 404)
        self.assertEqual(self.admin_a.patch(f"/api/v1/users/{member_b}/status/", {"is_active": False}).status_code, 404)

    def test_invitations_are_scoped(self):
        items = self.admin_a.get("/api/v1/invitations/").json()["items"]
        self.assertEqual(items, [])
        self.assertEqual(self.admin_a.post(f"/api/v1/invitations/{self.invitation_b}/revoke/").status_code, 404)
        self.assertEqual(self.admin_a.post(f"/api/v1/invitations/{self.invitation_b}/resend/").status_code, 404)

    def test_notifications_audit_and_analytics_are_scoped(self):
        notes_b = self.admin_b.get("/api/v1/notifications/").json()
        self.assertGreater(notes_b["count"], 0)
        note_id = notes_b["items"][0]["id"]
        self.assertEqual(self.admin_a.post(f"/api/v1/notifications/{note_id}/read/").status_code, 404)
        self.assertEqual(self.admin_a.get("/api/v1/notifications/").json()["count"], 0)

        actions = {log["resource_id"] for log in self.admin_a.get("/api/v1/audit-logs/").json()["items"]}
        self.assertNotIn(str(self.ticket_b), actions)

        totals = self.admin_a.get("/api/v1/analytics/overview/").json()["totals"]
        self.assertEqual(totals["total"], 0)

    def test_org_header_cannot_select_foreign_org(self):
        res = self.admin_a.get("/api/v1/tickets/", org="beta")
        self.assertEqual(res.status_code, 403)
        res = self.admin_a.get("/api/v1/tickets/", org=str(self.org_b.pk))
        self.assertEqual(res.status_code, 403)

    def test_multi_org_member_switches_context(self):
        agent = self.a["AGENT"][0]
        OrgUser.objects.create(user=agent, org=self.org_b, role=self.roles["USER"])
        c = self.client_for(agent)
        self.assertEqual(c.get("/api/v1/auth/me/").json()["organisation"]["slug"], "alpha")
        me_b = c.get("/api/v1/auth/me/", org="beta").json()
        self.assertEqual(me_b["organisation"]["slug"], "beta")
        self.assertEqual(me_b["role"], "USER")
        self.assertEqual(len(me_b["memberships"]), 2)
        # As a USER in beta they still only see their own tickets there.
        self.assertEqual(c.get("/api/v1/tickets/", org="beta").json()["count"], 0)
