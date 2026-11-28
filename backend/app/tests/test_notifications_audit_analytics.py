from datetime import timedelta

from django.utils import timezone

from app.models import AuditLog, Notification, Ticket
from app.tests.base import ApiTestCase


class NotificationTests(ApiTestCase):
    def setUp(self):
        self.org, self.p = self.make_org("note", {"MANAGER": ["m@note.test"], "AGENT": ["a@note.test", "b@note.test"], "USER": ["u@note.test"]})
        self.manager = self.client_for(self.p["MANAGER"][0])
        self.agent = self.client_for(self.p["AGENT"][0])
        self.agent_b = self.client_for(self.p["AGENT"][1])
        self.user = self.client_for(self.p["USER"][0])

    def types_for(self, user):
        return list(Notification.objects.filter(recipient=user).order_by("id").values_list("type", flat=True))

    def test_notifications_generated_across_workflow(self):
        t = self.create_ticket(self.user)
        self.assertIn("TICKET_CREATED", self.types_for(self.p["MANAGER"][0]))
        self.assertIn("TICKET_CREATED", self.types_for(self.p["ADMIN"][0]))
        self.assertEqual(self.types_for(self.p["USER"][0]), [])  # actor is never notified

        self.manager.post(f"/api/v1/tickets/{t}/assign/", {"assigned_to": self.p["AGENT"][0].pk})
        self.assertIn("TICKET_ASSIGNED", self.types_for(self.p["AGENT"][0]))
        self.manager.post(f"/api/v1/tickets/{t}/assign/", {"assigned_to": self.p["AGENT"][1].pk})
        self.assertIn("TICKET_UNASSIGNED", self.types_for(self.p["AGENT"][0]))

        self.agent_b.post(f"/api/v1/tickets/{t}/start/")
        self.agent_b.post(f"/api/v1/tickets/{t}/comments/", {"message": "On it"})
        self.agent_b.post(f"/api/v1/tickets/{t}/comments/", {"message": "secret", "is_internal": True})
        self.agent_b.post(f"/api/v1/tickets/{t}/resolve/")
        user_types = self.types_for(self.p["USER"][0])
        self.assertIn("TICKET_STATUS", user_types)
        self.assertEqual(user_types.count("TICKET_COMMENT"), 1)  # internal note not sent to the customer
        self.assertIn("TICKET_RESOLVED", user_types)

    def test_unread_count_mark_read_and_all(self):
        for _ in range(3):
            self.create_ticket(self.user)
        data = self.manager.get("/api/v1/notifications/").json()
        self.assertEqual(data["unread_count"], 3)
        first = data["items"][0]
        self.assertIsNotNone(first["ticket_id"])
        self.assertTrue(self.manager.post(f"/api/v1/notifications/{first['id']}/read/").json()["is_read"])
        self.assertEqual(self.manager.get("/api/v1/notifications/unread-count/").json()["unread_count"], 2)
        self.assertEqual(self.manager.get("/api/v1/notifications/", {"unread": True}).json()["count"], 2)
        self.manager.post("/api/v1/notifications/read-all/")
        self.assertEqual(self.manager.get("/api/v1/notifications/unread-count/").json()["unread_count"], 0)

    def test_cannot_read_someone_elses_notification(self):
        self.create_ticket(self.user)
        note = Notification.objects.filter(recipient=self.p["MANAGER"][0]).first()
        self.assertEqual(self.agent.post(f"/api/v1/notifications/{note.pk}/read/").status_code, 404)


class AuditLogTests(ApiTestCase):
    def setUp(self):
        self.org, self.p = self.make_org("aud", {"MANAGER": ["m@aud.test"], "AGENT": ["a@aud.test"]})
        self.admin = self.client_for(self.p["ADMIN"][0])
        self.manager = self.client_for(self.p["MANAGER"][0])

    def test_key_actions_audited_with_before_after(self):
        t = self.create_ticket(self.manager)
        self.manager.patch(f"/api/v1/tickets/{t}/", {"priority": "URGENT"})
        self.manager.post(f"/api/v1/tickets/{t}/assign/", {"assigned_to": self.p["AGENT"][0].pk})
        from app.models import OrgUser

        member = OrgUser.objects.get(user=self.p["AGENT"][0]).pk
        self.admin.patch(f"/api/v1/users/{member}/role/", {"role": "MANAGER"})
        self.admin.post("/api/v1/invitations/", {"email": "n@aud.test", "role": "USER"})
        self.admin.patch("/api/v1/organizations/current/", {"name": "Audited Inc"})

        actions = set(AuditLog.objects.filter(organisation=self.org).values_list("action", flat=True))
        for expected in ["auth.login", "ticket.created", "ticket.updated", "ticket.assigned", "member.role_changed", "invitation.sent", "org.updated"]:
            self.assertIn(expected, actions)

        upd = AuditLog.objects.get(action="ticket.updated")
        self.assertEqual(upd.before, {"priority": "HIGH"})
        self.assertEqual(upd.after, {"priority": "URGENT"})
        self.assertEqual(upd.actor, self.p["MANAGER"][0])
        role = AuditLog.objects.get(action="member.role_changed")
        self.assertEqual((role.before, role.after), ({"role": "AGENT"}, {"role": "MANAGER"}))

        listed = self.admin.get("/api/v1/audit-logs/", {"action": "ticket.assigned"}).json()
        self.assertEqual(listed["count"], 1)
        self.assertEqual(listed["items"][0]["actor"]["email"], "m@aud.test")
        distinct_actions = self.admin.get("/api/v1/audit-logs/actions/").json()
        self.assertIn("ticket.created", distinct_actions)
        self.assertEqual(len(distinct_actions), len(set(distinct_actions)))
        self.assertEqual(distinct_actions, sorted(distinct_actions))

    def test_audit_logs_are_append_only(self):
        self.create_ticket(self.manager)
        log = AuditLog.objects.filter(organisation=self.org).first()
        log.action = "tampered"
        with self.assertRaises(PermissionError):
            log.save()
        with self.assertRaises(PermissionError):
            log.delete()
        with self.assertRaises(PermissionError):
            AuditLog.objects.filter(pk=log.pk).update(action="tampered")
        with self.assertRaises(PermissionError):
            AuditLog.objects.all().delete()


class AnalyticsTests(ApiTestCase):
    def setUp(self):
        self.org, self.p = self.make_org("stats", {"MANAGER": ["m@stats.test"], "AGENT": ["a@stats.test"], "USER": ["u@stats.test"]})
        self.manager = self.client_for(self.p["MANAGER"][0])
        self.agent = self.client_for(self.p["AGENT"][0])
        self.user = self.client_for(self.p["USER"][0])

    def test_empty_org(self):
        data = self.manager.get("/api/v1/analytics/overview/").json()
        self.assertEqual(data["totals"]["total"], 0)
        self.assertIsNone(data["avg_resolution_seconds"])
        self.assertEqual(len(data["trend"]), 30)
        self.assertEqual(data["agents"], [])

    def test_aggregations_reflect_real_data(self):
        ids = [self.create_ticket(self.user, f"T{i}", p) for i, p in enumerate(["LOW", "HIGH", "HIGH", "URGENT"])]
        agent_id = self.p["AGENT"][0].pk
        for t in ids[:2]:
            self.manager.post(f"/api/v1/tickets/{t}/assign/", {"assigned_to": agent_id})
            self.agent.post(f"/api/v1/tickets/{t}/start/")
        self.agent.post(f"/api/v1/tickets/{ids[0]}/resolve/")
        Ticket.objects.filter(pk=ids[0]).update(resolved_at=timezone.now() + timedelta(hours=2))

        data = self.manager.get("/api/v1/analytics/overview/").json()
        self.assertEqual(data["scope"], "organisation")
        t = data["totals"]
        self.assertEqual((t["total"], t["open"], t["in_progress"], t["resolved"], t["closed"]), (4, 2, 1, 1, 0))
        self.assertEqual({r["key"]: r["count"] for r in data["by_priority"]}["HIGH"], 2)
        self.assertEqual(data["open_vs_closed"], {"open": 3, "closed": 1, "ratio": 3.0})
        self.assertGreaterEqual(data["avg_resolution_seconds"], 2 * 3600 - 60)
        self.assertEqual(sum(d["created"] for d in data["trend"]), 4)
        agent = data["agents"][0]
        self.assertEqual((agent["email"], agent["assigned"], agent["in_progress"], agent["resolved"]), ("a@stats.test", 2, 1, 1))

        personal = self.agent.get("/api/v1/analytics/overview/").json()
        self.assertEqual(personal["scope"], "personal")
        self.assertEqual(personal["totals"]["total"], 2)
        self.assertEqual(personal["agents"], [])

    def test_date_filters(self):
        t = self.create_ticket(self.user)
        Ticket.objects.filter(pk=t).update(created_at=timezone.now() - timedelta(days=60))
        self.create_ticket(self.user)
        self.assertEqual(self.manager.get("/api/v1/analytics/overview/").json()["totals"]["total"], 1)
        from_date = (timezone.localdate() - timedelta(days=90)).isoformat()
        data = self.manager.get("/api/v1/analytics/overview/", {"date_from": from_date}).json()
        self.assertEqual(data["totals"]["total"], 2)
        bad = self.manager.get("/api/v1/analytics/overview/", {"date_from": "2026-02-01", "date_to": "2026-01-01"})
        self.assertEqual(bad.status_code, 400)
