import shutil
import tempfile

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings

from app.models import Ticket, TicketEvent
from app.tests.base import ApiTestCase

MEDIA = tempfile.mkdtemp()


@override_settings(MEDIA_ROOT=MEDIA)
class TicketWorkflowTests(ApiTestCase):
    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        shutil.rmtree(MEDIA, ignore_errors=True)

    def setUp(self):
        self.org, self.p = self.make_org("flow", {"MANAGER": ["m@flow.test"], "AGENT": ["a1@flow.test", "a2@flow.test"], "USER": ["u@flow.test"]})
        self.manager = self.client_for(self.p["MANAGER"][0])
        self.agent1 = self.client_for(self.p["AGENT"][0])
        self.agent2 = self.client_for(self.p["AGENT"][1])
        self.user = self.client_for(self.p["USER"][0])

    def test_full_lifecycle_records_timestamps_and_events(self):
        t = self.create_ticket(self.user, "VPN down", "URGENT")
        a1 = self.p["AGENT"][0].pk
        self.assertEqual(self.manager.post(f"/api/v1/tickets/{t}/assign/", {"assigned_to": a1}).json()["status"], "ASSIGNED")
        detail = self.agent1.get(f"/api/v1/tickets/{t}/").json()
        self.assertEqual(detail["actions"], ["start"])
        self.assertEqual(self.agent1.post(f"/api/v1/tickets/{t}/start/").json()["status"], "IN_PROGRESS")
        self.assertEqual(self.agent1.post(f"/api/v1/tickets/{t}/resolve/").json()["status"], "RESOLVED")
        self.assertEqual(self.manager.post(f"/api/v1/tickets/{t}/close/").json()["status"], "CLOSED")

        ticket = Ticket.objects.get(pk=t)
        self.assertIsNotNone(ticket.assigned_at)
        self.assertIsNotNone(ticket.started_at)
        self.assertIsNotNone(ticket.resolved_at)
        self.assertIsNotNone(ticket.closed_at)
        self.assertTrue(ticket.is_closed)
        detail = self.manager.get(f"/api/v1/tickets/{t}/").json()
        self.assertIsNotNone(detail["resolution_seconds"])
        self.assertEqual(detail["actions"], [])
        events = [(e["event_type"], e["to_value"]) for e in self.manager.get(f"/api/v1/tickets/{t}/activity/").json()]
        self.assertEqual(
            events,
            [
                ("CREATED", "OPEN"),
                ("ASSIGNED", "a1@flow.test"),
                ("STATUS_CHANGED", "ASSIGNED"),
                ("STATUS_CHANGED", "IN_PROGRESS"),
                ("STATUS_CHANGED", "RESOLVED"),
                ("STATUS_CHANGED", "CLOSED"),
            ],
        )

    def test_invalid_transitions_rejected(self):
        t = self.create_ticket(self.user)
        res = self.manager.post(f"/api/v1/tickets/{t}/resolve/")
        self.assertEqual(res.status_code, 400)
        self.assertEqual(res.json()["code"], "invalid_transition")
        self.assertEqual(self.manager.post(f"/api/v1/tickets/{t}/close/").status_code, 400)
        self.assertEqual(self.manager.post(f"/api/v1/tickets/{t}/transition/", {"status": "ASSIGNED"}).status_code, 400)
        self.assertEqual(self.manager.post(f"/api/v1/tickets/{t}/transition/", {"status": "BOGUS"}).status_code, 400)

    def test_only_assignee_can_start(self):
        t = self.create_ticket(self.user)
        self.manager.post(f"/api/v1/tickets/{t}/assign/", {"assigned_to": self.p["AGENT"][0].pk})
        self.assertEqual(self.agent2.post(f"/api/v1/tickets/{t}/start/").status_code, 404)  # not visible
        self.assertEqual(self.manager.post(f"/api/v1/tickets/{t}/start/").status_code, 403)
        self.assertEqual(self.agent1.post(f"/api/v1/tickets/{t}/transition/", {"status": "IN_PROGRESS"}).status_code, 200)
        # Managers may resolve on behalf of the agent.
        self.assertEqual(self.manager.post(f"/api/v1/tickets/{t}/resolve/").status_code, 200)

    def test_reassignment_history_and_state(self):
        t = self.create_ticket(self.user)
        a1, a2 = self.p["AGENT"][0].pk, self.p["AGENT"][1].pk
        self.manager.post(f"/api/v1/tickets/{t}/assign/", {"assigned_to": a1})
        self.agent1.post(f"/api/v1/tickets/{t}/start/")
        res = self.manager.post(f"/api/v1/tickets/{t}/assign/", {"assigned_to": a2})
        self.assertEqual(res.json()["status"], "ASSIGNED")
        self.assertEqual(self.manager.post(f"/api/v1/tickets/{t}/assign/", {"assigned_to": a2}).status_code, 400)
        history = TicketEvent.objects.filter(ticket_id=t, event_type="ASSIGNED").values_list("from_value", "to_value")
        self.assertEqual(list(history), [("", "a1@flow.test"), ("a1@flow.test", "a2@flow.test")])
        self.assertEqual(self.agent1.get(f"/api/v1/tickets/{t}/").status_code, 404)
        self.assertEqual(self.agent2.get(f"/api/v1/tickets/{t}/").status_code, 200)

    def test_edit_permissions(self):
        t = self.create_ticket(self.user)
        res = self.user.patch(f"/api/v1/tickets/{t}/", {"title": "Better title", "priority": "LOW"})
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["title"], "Better title")
        self.manager.post(f"/api/v1/tickets/{t}/assign/", {"assigned_to": self.p["AGENT"][0].pk})
        self.assertEqual(self.user.patch(f"/api/v1/tickets/{t}/", {"title": "again"}).status_code, 403)
        self.assertEqual(self.agent1.patch(f"/api/v1/tickets/{t}/", {"priority": "URGENT"}).status_code, 403)
        res = self.manager.patch(f"/api/v1/tickets/{t}/", {"priority": "URGENT", "due_date": "2030-01-01T00:00:00Z"})
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["priority"], "URGENT")
        self.assertEqual(self.manager.patch(f"/api/v1/tickets/{t}/", {"priority": "MEGA"}).status_code, 400)
        self.assertEqual(self.manager.patch(f"/api/v1/tickets/{t}/", {"title": "  "}).status_code, 400)

    def test_create_validation(self):
        res = self.user.post("/api/v1/tickets/", {"title": "", "description": "x", "priority": "LOW"})
        self.assertEqual(res.status_code, 400)
        res = self.user.post("/api/v1/tickets/", {"title": "x", "description": "x", "priority": "NOPE"})
        self.assertEqual(res.status_code, 400)
        res = self.user.post("/api/v1/tickets/", {"title": "x"})
        self.assertEqual(res.status_code, 422)

    def test_list_search_filter_sort_paginate(self):
        for i, prio in enumerate(["LOW", "URGENT", "MEDIUM", "HIGH", "LOW"]):
            self.create_ticket(self.user, f"Issue {i} keyboard" if i % 2 == 0 else f"Issue {i} mouse", prio)
        page = self.manager.get("/api/v1/tickets/", {"page_size": 2}).json()
        self.assertEqual((page["count"], page["total_pages"], len(page["items"])), (5, 3, 2))
        self.assertEqual(self.manager.get("/api/v1/tickets/", {"search": "mouse"}).json()["count"], 2)
        self.assertEqual(self.manager.get("/api/v1/tickets/", {"priority": "LOW"}).json()["count"], 2)
        self.assertEqual(self.manager.get("/api/v1/tickets/", {"status": "OPEN,ASSIGNED"}).json()["count"], 5)
        self.assertEqual(self.manager.get("/api/v1/tickets/", {"assigned_to": "unassigned"}).json()["count"], 5)
        ordered = [t["priority"] for t in self.manager.get("/api/v1/tickets/", {"sort": "-priority"}).json()["items"]]
        self.assertEqual(ordered[:2], ["URGENT", "HIGH"])

    def test_closed_ticket_rejects_comments(self):
        t = self.create_ticket(self.user)
        self.manager.post(f"/api/v1/tickets/{t}/assign/", {"assigned_to": self.p["AGENT"][0].pk})
        self.agent1.post(f"/api/v1/tickets/{t}/start/")
        self.agent1.post(f"/api/v1/tickets/{t}/resolve/")
        self.manager.post(f"/api/v1/tickets/{t}/close/")
        self.assertEqual(self.user.post(f"/api/v1/tickets/{t}/comments/", {"message": "hi"}).status_code, 400)
        self.assertEqual(self.manager.patch(f"/api/v1/tickets/{t}/", {"title": "x"}).status_code, 403)

    def test_attachments_upload_download_and_validation(self):
        t = self.create_ticket(self.user)
        res = self.user.upload(f"/api/v1/tickets/{t}/attachments/", SimpleUploadedFile("log.txt", b"stack trace", content_type="text/plain"))
        self.assertEqual(res.status_code, 201, res.content)
        att = res.json()
        self.assertEqual(att["name"], "log.txt")
        dl = self.manager.get(att["download_url"])
        self.assertEqual(dl.status_code, 200)
        self.assertEqual(b"".join(dl.streaming_content), b"stack trace")
        self.assertIn("attachment", dl["Content-Disposition"])
        self.assertEqual(dl["X-Content-Type-Options"], "nosniff")
        # Agent that cannot see the ticket cannot download.
        self.assertEqual(self.agent2.get(att["download_url"]).status_code, 404)

        bad = self.user.upload(f"/api/v1/tickets/{t}/attachments/", SimpleUploadedFile("evil.exe", b"MZ"))
        self.assertEqual(bad.status_code, 400)
        html = self.user.upload(f"/api/v1/tickets/{t}/attachments/", SimpleUploadedFile("x.html", b"<script>"))
        self.assertEqual(html.status_code, 400)
        with self.settings(ATTACHMENT_MAX_BYTES=5):
            big = self.user.upload(f"/api/v1/tickets/{t}/attachments/", SimpleUploadedFile("big.txt", b"0123456789"))
        self.assertEqual(big.status_code, 400)
        self.assertEqual(len(self.user.get(f"/api/v1/tickets/{t}/attachments/").json()), 1)

    def test_assignees_endpoint(self):
        emails = {m["user"]["email"] for m in self.manager.get("/api/v1/tickets/assignees/").json()}
        self.assertIn("a1@flow.test", emails)
        self.assertNotIn("u@flow.test", emails)
        self.assertEqual(self.user.get("/api/v1/tickets/assignees/").status_code, 403)
