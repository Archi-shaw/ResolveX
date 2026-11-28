"""
End-to-end API scenario covering the critical business workflow:
org creation -> invitations -> ticket lifecycle -> notifications -> audit -> analytics -> isolation.
"""

from django.core import mail

from app.tests.base import PASSWORD, ApiClient, ApiTestCase
from app.tests.test_invitations import token_from_mail


class CriticalWorkflowTest(ApiTestCase):
    def test_full_platform_workflow(self):
        # 1. Admin creates an organisation.
        admin = ApiClient()
        res = admin.post(
            "/api/v1/auth/create-org/",
            {
                "org_name": "Northwind",
                "full_name": "Nora Admin",
                "org_email": "it@northwind.test",
                "personal_email": "nora@northwind.test",
                "password": PASSWORD,
                "org_slug": "northwind",
                "team_size": 25,
            },
        )
        self.assertEqual(res.status_code, 200, res.content)

        # 2. Admin logs in (fresh session).
        admin = ApiClient()
        admin.login("nora@northwind.test")

        # 3. Admin invites a manager.
        res = admin.post("/api/v1/invitations/", {"email": "max@northwind.test", "role": "MANAGER"})
        self.assertEqual(res.status_code, 201, res.content)

        # 4. Manager accepts the invitation.
        manager = ApiClient()
        res = manager.post(
            "/api/v1/invitations/accept/",
            {"token": token_from_mail(mail.outbox[-1]), "password": PASSWORD, "full_name": "Max Manager"},
        )
        self.assertEqual(res.json()["res"]["role"], "MANAGER")

        # 5. Manager invites an agent, who accepts.
        res = manager.post("/api/v1/invitations/", {"email": "ari@northwind.test", "role": "AGENT"})
        self.assertEqual(res.status_code, 201, res.content)
        agent = ApiClient()
        res = agent.post(
            "/api/v1/invitations/accept/",
            {"token": token_from_mail(mail.outbox[-1]), "password": PASSWORD, "full_name": "Ari Agent"},
        )
        agent_id = agent.get("/api/v1/auth/me/").json()["user"]["id"]

        # 6. A user (customer) registers and creates a ticket.
        user = ApiClient()
        user.post(
            "/api/v1/auth/register-user/",
            {"full_name": "Una User", "email": "una@customer.test", "password": PASSWORD, "org_slug": "northwind"},
        )
        res = user.post("/api/v1/tickets/", {"title": "Cannot export invoices", "description": "Export button 500s", "priority": "HIGH"})
        self.assertEqual(res.status_code, 201)
        ticket_id = res.json()["id"]

        # 7. Manager assigns the ticket.
        self.assertEqual(manager.post(f"/api/v1/tickets/{ticket_id}/assign/", {"assigned_to": agent_id}).status_code, 200)

        # 8. Agent starts working on it and leaves an internal note + public reply.
        self.assertEqual(agent.post(f"/api/v1/tickets/{ticket_id}/start/").json()["status"], "IN_PROGRESS")
        agent.post(f"/api/v1/tickets/{ticket_id}/comments/", {"message": "Root cause: bad index", "is_internal": True})
        agent.post(f"/api/v1/tickets/{ticket_id}/comments/", {"message": "Fix deployed, please retry"})

        # 9. Agent resolves the ticket.
        self.assertEqual(agent.post(f"/api/v1/tickets/{ticket_id}/resolve/").json()["status"], "RESOLVED")

        # 10. User and manager view the updated ticket.
        seen_by_user = user.get(f"/api/v1/tickets/{ticket_id}/").json()
        self.assertEqual(seen_by_user["status"], "RESOLVED")
        self.assertEqual(seen_by_user["assigned_to"]["email"], "ari@northwind.test")
        self.assertEqual([c["message"] for c in user.get(f"/api/v1/tickets/{ticket_id}/comments/").json()], ["Fix deployed, please retry"])
        self.assertIn("close", manager.get(f"/api/v1/tickets/{ticket_id}/").json()["actions"])
        manager.post(f"/api/v1/tickets/{ticket_id}/close/")

        # 11. Notifications were generated.
        user_notes = [n["type"] for n in user.get("/api/v1/notifications/").json()["items"]]
        self.assertIn("TICKET_RESOLVED", user_notes)
        self.assertIn("TICKET_COMMENT", user_notes)
        self.assertIn("TICKET_ASSIGNED", [n["type"] for n in agent.get("/api/v1/notifications/").json()["items"]])
        admin_notes = [n["type"] for n in admin.get("/api/v1/notifications/").json()["items"]]
        self.assertIn("INVITATION_ACCEPTED", admin_notes)
        self.assertIn("TICKET_CREATED", admin_notes)

        # 12. Audit logs recorded the important actions.
        actions = {log["action"] for log in admin.get("/api/v1/audit-logs/", {"page_size": 100}).json()["items"]}
        for expected in [
            "org.created", "auth.login", "invitation.sent", "invitation.accepted", "member.joined",
            "ticket.created", "ticket.assigned", "ticket.status_changed", "ticket.commented",
        ]:
            self.assertIn(expected, actions)

        # 13. Analytics reflects the changes.
        stats = admin.get("/api/v1/analytics/overview/").json()
        self.assertEqual(stats["totals"]["total"], 1)
        self.assertEqual(stats["totals"]["closed"], 1)
        self.assertEqual(stats["agents"][0]["email"], "ari@northwind.test")
        self.assertEqual(stats["members"], 4)

        # 14. Someone from another organisation cannot see any of it.
        outsider = ApiClient()
        outsider.post(
            "/api/v1/auth/create-org/",
            {
                "org_name": "Rival", "full_name": "Rex", "org_email": "r@rival.test",
                "personal_email": "rex@rival.test", "password": PASSWORD, "org_slug": "rival",
            },
        )
        self.assertEqual(outsider.get(f"/api/v1/tickets/{ticket_id}/").status_code, 404)
        self.assertEqual(outsider.get("/api/v1/tickets/").json()["count"], 0)
        self.assertEqual(outsider.get("/api/v1/tickets/", org="northwind").status_code, 403)
        self.assertNotIn("nora@northwind.test", {m["user"]["email"] for m in outsider.get("/api/v1/users/").json()["items"]})
        self.assertEqual(outsider.get("/api/v1/analytics/overview/").json()["totals"]["total"], 0)
