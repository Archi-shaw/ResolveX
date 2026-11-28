from app.core import permissions as P
from app.models import OrgUser
from app.tests.base import ApiTestCase


class PermissionMatrixTests(ApiTestCase):
    def test_role_matrix(self):
        self.assertTrue(P.has_perm("ADMIN", P.AUDIT_VIEW))
        self.assertFalse(P.has_perm("MANAGER", P.AUDIT_VIEW))
        self.assertTrue(P.has_perm("MANAGER", P.TICKET_ASSIGN))
        self.assertFalse(P.has_perm("AGENT", P.TICKET_ASSIGN))
        self.assertTrue(P.has_perm("AGENT", P.TICKET_INTERNAL_NOTE))
        self.assertFalse(P.has_perm("USER", P.TICKET_INTERNAL_NOTE))
        self.assertFalse(P.has_perm("USER", P.TICKET_VIEW_ALL))
        self.assertFalse(P.has_perm("BOGUS", P.TICKET_CREATE))

    def test_can_grant_role(self):
        self.assertTrue(P.can_grant_role("ADMIN", "ADMIN"))
        self.assertTrue(P.can_grant_role("MANAGER", "AGENT"))
        self.assertTrue(P.can_grant_role("MANAGER", "USER"))
        self.assertFalse(P.can_grant_role("MANAGER", "MANAGER"))
        self.assertFalse(P.can_grant_role("MANAGER", "ADMIN"))
        self.assertFalse(P.can_grant_role("AGENT", "USER"))
        self.assertFalse(P.can_grant_role("ADMIN", "SUPERUSER"))


class RbacEndpointTests(ApiTestCase):
    def setUp(self):
        self.org, self.p = self.make_org(
            "rbac", {"MANAGER": ["m@rbac.test"], "AGENT": ["a1@rbac.test", "a2@rbac.test"], "USER": ["u1@rbac.test", "u2@rbac.test"]}
        )
        self.admin = self.client_for(self.p["ADMIN"][0])
        self.manager = self.client_for(self.p["MANAGER"][0])
        self.agent1 = self.client_for(self.p["AGENT"][0])
        self.agent2 = self.client_for(self.p["AGENT"][1])
        self.user1 = self.client_for(self.p["USER"][0])
        self.user2 = self.client_for(self.p["USER"][1])

    def test_ticket_visibility_by_role(self):
        t1 = self.create_ticket(self.user1, "u1 ticket")
        self.create_ticket(self.user2, "u2 ticket")
        self.manager.post(f"/api/v1/tickets/{t1}/assign/", {"assigned_to": self.p["AGENT"][0].pk})

        self.assertEqual(self.admin.get("/api/v1/tickets/").json()["count"], 2)
        self.assertEqual(self.manager.get("/api/v1/tickets/").json()["count"], 2)
        self.assertEqual([t["id"] for t in self.agent1.get("/api/v1/tickets/").json()["items"]], [t1])
        self.assertEqual(self.agent2.get("/api/v1/tickets/").json()["count"], 0)
        self.assertEqual([t["id"] for t in self.user1.get("/api/v1/tickets/").json()["items"]], [t1])
        self.assertEqual(self.user2.get(f"/api/v1/tickets/{t1}/").status_code, 404)
        self.assertEqual(self.agent2.get(f"/api/v1/tickets/{t1}/").status_code, 404)

    def test_only_admin_and_manager_assign_and_close(self):
        t = self.create_ticket(self.user1)
        agent_id = self.p["AGENT"][0].pk
        self.assertEqual(self.agent1.post(f"/api/v1/tickets/{t}/assign/", {"assigned_to": agent_id}).status_code, 403)
        self.assertEqual(self.user1.post(f"/api/v1/tickets/{t}/assign/", {"assigned_to": agent_id}).status_code, 403)
        self.assertEqual(self.manager.post(f"/api/v1/tickets/{t}/assign/", {"assigned_to": agent_id}).status_code, 200)
        self.agent1.post(f"/api/v1/tickets/{t}/start/")
        self.agent1.post(f"/api/v1/tickets/{t}/resolve/")
        self.assertEqual(self.agent1.post(f"/api/v1/tickets/{t}/close/").status_code, 403)
        self.assertEqual(self.user1.post(f"/api/v1/tickets/{t}/close/").status_code, 403)
        self.assertEqual(self.admin.post(f"/api/v1/tickets/{t}/close/").status_code, 200)

    def test_cannot_assign_to_user_role(self):
        t = self.create_ticket(self.user1)
        res = self.manager.post(f"/api/v1/tickets/{t}/assign/", {"assigned_to": self.p["USER"][1].pk})
        self.assertEqual(res.status_code, 400)

    def test_admin_only_endpoints(self):
        for c in (self.manager, self.agent1, self.user1):
            self.assertEqual(c.get("/api/v1/audit-logs/").status_code, 403)
            self.assertEqual(c.patch("/api/v1/organizations/current/", {"name": "x"}).status_code, 403)
        member = OrgUser.objects.get(user=self.p["AGENT"][0]).pk
        self.assertEqual(self.manager.patch(f"/api/v1/users/{member}/role/", {"role": "MANAGER"}).status_code, 403)
        self.assertEqual(self.admin.get("/api/v1/audit-logs/").status_code, 200)

    def test_user_management_visibility(self):
        self.assertEqual(self.agent1.get("/api/v1/users/").status_code, 403)
        self.assertEqual(self.user1.get("/api/v1/users/").status_code, 403)
        self.assertEqual(self.manager.get("/api/v1/users/").status_code, 200)

    def test_role_changes_guard_rails(self):
        own = OrgUser.objects.get(user=self.p["ADMIN"][0]).pk
        self.assertEqual(self.admin.patch(f"/api/v1/users/{own}/role/", {"role": "USER"}).status_code, 403)
        self.assertEqual(self.admin.patch(f"/api/v1/users/{own}/status/", {"is_active": False}).status_code, 403)
        agent = OrgUser.objects.get(user=self.p["AGENT"][0]).pk
        res = self.admin.patch(f"/api/v1/users/{agent}/role/", {"role": "MANAGER"})
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()["role"], "MANAGER")
        self.assertEqual(self.admin.patch(f"/api/v1/users/{agent}/role/", {"role": "GOD"}).status_code, 400)

        deact = self.admin.patch(f"/api/v1/users/{agent}/status/", {"is_active": False})
        self.assertEqual(deact.status_code, 200)
        # Deactivated member's existing session no longer works.
        self.assertEqual(self.agent1.get("/api/v1/tickets/").status_code, 403)

    def test_last_admin_cannot_be_demoted(self):
        second = self.make_user("admin2@rbac.test")
        m2 = OrgUser.objects.create(user=second, org=self.org, role=self.roles["ADMIN"])
        c2 = self.client_for(second)
        first = OrgUser.objects.get(user=self.p["ADMIN"][0]).pk
        self.assertEqual(c2.patch(f"/api/v1/users/{first}/role/", {"role": "MANAGER"}).status_code, 200)
        # Now `second` is the only admin; first (now manager) cannot touch roles at all.
        self.assertEqual(self.admin.patch(f"/api/v1/users/{m2.pk}/role/", {"role": "USER"}).status_code, 403)

    def test_internal_notes_hidden_from_users(self):
        t = self.create_ticket(self.user1)
        self.manager.post(f"/api/v1/tickets/{t}/assign/", {"assigned_to": self.p["AGENT"][0].pk})
        self.assertEqual(self.agent1.post(f"/api/v1/tickets/{t}/comments/", {"message": "internal", "is_internal": True}).status_code, 201)
        self.assertEqual(self.agent1.post(f"/api/v1/tickets/{t}/comments/", {"message": "public"}).status_code, 201)
        self.assertEqual(self.user1.post(f"/api/v1/tickets/{t}/comments/", {"message": "sneaky", "is_internal": True}).status_code, 403)
        user_view = [c["message"] for c in self.user1.get(f"/api/v1/tickets/{t}/comments/").json()]
        self.assertEqual(user_view, ["public"])
        agent_view = [c["message"] for c in self.agent1.get(f"/api/v1/tickets/{t}/comments/").json()]
        self.assertEqual(agent_view, ["internal", "public"])
        user_events = [e["event_type"] for e in self.user1.get(f"/api/v1/tickets/{t}/activity/").json()]
        self.assertEqual(user_events.count("COMMENTED"), 1)

    def test_me_permissions_by_role(self):
        perms = self.user1.get("/api/v1/auth/me/").json()["permissions"]
        self.assertIn("ticket.create", perms)
        self.assertNotIn("ticket.assign", perms)
