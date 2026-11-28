import type { Role } from "@/lib/types";

export const ROLE_BASE: Record<Role, string> = {
  ADMIN: "/admin",
  MANAGER: "/manager",
  AGENT: "/agent",
  USER: "/user",
};

export const ROLE_LABEL: Record<Role, string> = {
  ADMIN: "Admin",
  MANAGER: "Manager",
  AGENT: "Agent",
  USER: "User",
};

export function homeFor(role?: string | null) {
  return ROLE_BASE[(role as Role) || "USER"] || "/user";
}

/** Path of a ticket's detail page within the current role's area. */
export function ticketPath(base: string, id: number) {
  return base === "/agent" ? `${base}/tasks/${id}` : `${base}/tickets/${id}`;
}

export const PERMS = {
  TICKET_CREATE: "ticket.create",
  TICKET_VIEW_ALL: "ticket.view_all",
  TICKET_UPDATE: "ticket.update",
  TICKET_ASSIGN: "ticket.assign",
  TICKET_INTERNAL_NOTE: "ticket.internal_note",
  TICKET_ATTACH: "ticket.attach",
  TICKET_COMMENT: "ticket.comment",
  USER_VIEW: "user.view",
  USER_MANAGE: "user.manage",
  INVITATION_VIEW: "invitation.view",
  INVITATION_SEND: "invitation.send",
  ORG_MANAGE: "org.manage",
  ANALYTICS_VIEW: "analytics.view",
  AUDIT_VIEW: "audit.view",
} as const;

/** Roles the current role may grant (mirrors app.core.permissions.can_grant_role). */
export function grantableRoles(role: Role): Role[] {
  if (role === "ADMIN") return ["ADMIN", "MANAGER", "AGENT", "USER"];
  if (role === "MANAGER") return ["AGENT", "USER"];
  return [];
}
