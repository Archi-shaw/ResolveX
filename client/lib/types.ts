export type Role = "ADMIN" | "MANAGER" | "AGENT" | "USER";
export type TicketStatus = "OPEN" | "ASSIGNED" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
export type TicketPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type WorkflowAction = "assign" | "start" | "resolve" | "close";

export type UserBrief = { id: number | null; email: string; name: string };

export type Membership = { org_id: number; org_name: string; org_slug: string; role: Role };

export type Me = {
  user: {
    id: number;
    email: string;
    name: string;
    first_name: string;
    last_name: string;
    date_joined: string;
    last_login: string | null;
  };
  organisation: { id: number; name: string; slug: string };
  role: Role;
  permissions: string[];
  memberships: Membership[];
};

export type AuthResponse = {
  success: boolean;
  message: string;
  res: { role: Role; email: string; org_slug: string };
  me: Me;
};

export type Paginated<T> = {
  items: T[];
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
};

export type Ticket = {
  id: number;
  title: string;
  description: string;
  priority: TicketPriority;
  status: TicketStatus;
  created_by: UserBrief;
  assigned_to: UserBrief | null;
  due_date: string | null;
  assigned_at: string | null;
  started_at: string | null;
  resolved_at: string | null;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
  duration_seconds: number;
  resolution_seconds: number | null;
  comment_count: number | null;
};

export type TicketDetail = Ticket & { actions: WorkflowAction[]; can_edit: boolean };

export type Comment = { id: number; message: string; is_internal: boolean; author: UserBrief; created_at: string };

export type TicketEvent = {
  id: number;
  event_type: "CREATED" | "UPDATED" | "ASSIGNED" | "STATUS_CHANGED" | "COMMENTED" | "ATTACHMENT_ADDED";
  from_value: string;
  to_value: string;
  actor: UserBrief | null;
  created_at: string;
};

export type Attachment = {
  id: number;
  name: string;
  content_type: string;
  size: number;
  uploaded_by: UserBrief | null;
  created_at: string;
  download_url: string;
};

export type Member = {
  id: number;
  user: UserBrief;
  role: Role;
  is_active: boolean;
  joined_at: string;
  last_login: string | null;
};

export type InvitationStatus = "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED";

export type Invitation = {
  id: number;
  email: string;
  role: Role;
  status: InvitationStatus;
  invited_by: UserBrief | null;
  expires_at: string;
  accepted_at: string | null;
  revoked_at: string | null;
  last_sent_at: string | null;
  send_count: number;
  created_at: string;
  invite_url?: string;
  email_sent?: boolean;
};

export type Notification = {
  id: number;
  type: string;
  title: string;
  message: string;
  ticket_id: number | null;
  actor: UserBrief | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
};

export type AuditLog = {
  id: number;
  action: string;
  resource_type: string;
  resource_id: string;
  actor: UserBrief | null;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  metadata: Record<string, unknown>;
  ip_address: string | null;
  created_at: string;
};

export type Analytics = {
  scope: "organisation" | "personal";
  date_from: string;
  date_to: string;
  totals: {
    total: number;
    open: number;
    assigned: number;
    in_progress: number;
    resolved: number;
    closed: number;
    unassigned_open: number;
    overdue: number;
  };
  by_status: { key: TicketStatus; count: number }[];
  by_priority: { key: TicketPriority; count: number }[];
  avg_resolution_seconds: number | null;
  open_vs_closed: { open: number; closed: number; ratio: number | null };
  trend: { date: string; created: number; resolved: number }[];
  agents: {
    user_id: number;
    email: string;
    name: string;
    assigned: number;
    in_progress: number;
    resolved: number;
    avg_resolution_seconds: number | null;
  }[];
  members: number | null;
};

export type Organisation = {
  id: number;
  name: string;
  slug: string;
  team_size: number | null;
  allow_public_signup: boolean;
  owner: UserBrief | null;
  created_at: string;
  role: Role;
  member_count: number;
};
