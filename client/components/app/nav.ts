import {
  BarChart3,
  Bell,
  HelpCircle,
  LayoutDashboard,
  ListChecks,
  Mail,
  PlusCircle,
  ScrollText,
  Settings,
  Ticket,
  UserCircle,
  Users,
} from "lucide-react";
import type { Role } from "@/lib/types";

export type NavItem = {
  title: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: string;
};

export const NAV: Record<Role, { main: NavItem[]; footer: NavItem[] }> = {
  ADMIN: {
    main: [
      { title: "Dashboard", url: "/admin", icon: LayoutDashboard },
      { title: "Tickets", url: "/admin/tickets", icon: Ticket },
      { title: "Users", url: "/admin/users", icon: Users, permission: "user.view" },
      { title: "Invitations", url: "/admin/invite", icon: Mail, permission: "invitation.view" },
      { title: "Analytics", url: "/admin/analytics", icon: BarChart3, permission: "analytics.view" },
      { title: "Audit logs", url: "/admin/logs", icon: ScrollText, permission: "audit.view" },
      { title: "Notifications", url: "/admin/notifications", icon: Bell },
      { title: "Organisation", url: "/admin/org_setting", icon: Settings, permission: "org.manage" },
    ],
    footer: [
      { title: "Profile", url: "/admin/profile", icon: UserCircle },
      { title: "Help", url: "/admin/help", icon: HelpCircle },
    ],
  },
  MANAGER: {
    main: [
      { title: "Dashboard", url: "/manager", icon: LayoutDashboard },
      { title: "Tickets", url: "/manager/tickets", icon: Ticket },
      { title: "Team", url: "/manager/team", icon: Users, permission: "user.view" },
      { title: "Invitations", url: "/manager/invite", icon: Mail, permission: "invitation.view" },
      { title: "Analytics", url: "/manager/analytics", icon: BarChart3, permission: "analytics.view" },
      { title: "Notifications", url: "/manager/notifications", icon: Bell },
    ],
    footer: [
      { title: "Profile", url: "/manager/profile", icon: UserCircle },
      { title: "Help", url: "/manager/help", icon: HelpCircle },
    ],
  },
  AGENT: {
    main: [
      { title: "Dashboard", url: "/agent", icon: LayoutDashboard },
      { title: "My tasks", url: "/agent/tasks", icon: ListChecks },
      { title: "Notifications", url: "/agent/notifications", icon: Bell },
    ],
    footer: [
      { title: "Profile", url: "/agent/profile", icon: UserCircle },
      { title: "Help", url: "/agent/help", icon: HelpCircle },
    ],
  },
  USER: {
    main: [
      { title: "Dashboard", url: "/user", icon: LayoutDashboard },
      { title: "Raise a ticket", url: "/user/raisetickets", icon: PlusCircle, permission: "ticket.create" },
      { title: "My tickets", url: "/user/tickets", icon: Ticket },
      { title: "Notifications", url: "/user/notifications", icon: Bell },
    ],
    footer: [
      { title: "Profile", url: "/user/profile", icon: UserCircle },
      { title: "Help", url: "/user/help", icon: HelpCircle },
    ],
  },
};
