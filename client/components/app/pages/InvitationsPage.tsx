"use client";

import { useState } from "react";
import { Copy, Mail, RotateCw, Send, XCircle } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/hooks";
import { formatDate, timeAgo } from "@/lib/format";
import { grantableRoles, PERMS, ROLE_LABEL } from "@/lib/roles";
import type { Invitation, Paginated, Role } from "@/lib/types";
import {
  Btn,
  EmptyState,
  ErrorState,
  Field,
  FormError,
  InvitationBadge,
  PageHeader,
  Pagination,
  Panel,
  RoleBadge,
  Select,
  SkeletonRows,
  TextInput,
} from "@/components/app/ui";

const STATUS_TABS = ["", "PENDING", "ACCEPTED", "EXPIRED", "REVOKED"] as const;

export function InvitationsPage() {
  const { me, can } = useAuth();
  const toast = useToast();
  const roles = me ? grantableRoles(me.role) : [];
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>(roles.includes("AGENT") ? "AGENT" : roles[0] ?? "USER");
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [lastLink, setLastLink] = useState<{ email: string; url: string; sent: boolean } | null>(null);
  const [tab, setTab] = useState<(typeof STATUS_TABS)[number]>("");
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState<number | null>(null);
  const list = useApi<Paginated<Invitation>>("/api/v1/invitations/", { page, status: tab });
  const canSend = can(PERMS.INVITATION_SEND);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      setFormError("Enter a valid email address");
      return;
    }
    setSending(true);
    try {
      const inv = await api<Invitation>("/api/v1/invitations/", { method: "POST", body: { email: email.trim(), role } });
      setLastLink({ email: inv.email, url: inv.invite_url!, sent: !!inv.email_sent });
      toast.success(inv.email_sent ? `Invitation sent to ${inv.email}` : `Invitation created for ${inv.email}`);
      setEmail("");
      void list.reload();
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setSending(false);
    }
  };

  const resend = async (inv: Invitation) => {
    setBusy(inv.id);
    try {
      const res = await api<Invitation>(`/api/v1/invitations/${inv.id}/resend/`, { method: "POST" });
      setLastLink({ email: res.email, url: res.invite_url!, sent: !!res.email_sent });
      toast.success(`New invitation link issued for ${inv.email}`);
      void list.reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const revoke = async (inv: Invitation) => {
    setBusy(inv.id);
    try {
      await api(`/api/v1/invitations/${inv.id}/revoke/`, { method: "POST" });
      toast.success(`Invitation for ${inv.email} revoked`);
      void list.reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Invitations" description="Invite teammates by email. Links are single-use and expire after 7 days." />

      {canSend && (
        <Panel title="Invite a teammate">
          <form onSubmit={send} className="grid gap-3 sm:grid-cols-[1fr_12rem_auto] sm:items-end" noValidate>
            <Field label="Email address" htmlFor="invite-email">
              <TextInput id="invite-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" autoComplete="off" />
            </Field>
            <Field label="Role" htmlFor="invite-role">
              <Select id="invite-role" value={role} onChange={(e) => setRole(e.target.value as Role)}>
                {roles.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
              </Select>
            </Field>
            <Btn type="submit" loading={sending}>
              <Send className="h-3.5 w-3.5" /> Send invite
            </Btn>
          </form>
          <div className="mt-3"><FormError message={formError} /></div>
          {me?.role === "MANAGER" && <p className="mt-2 text-xs text-zinc-500">Managers can invite agents and users. Ask an admin to invite managers or admins.</p>}
          {lastLink && (
            <div className="mt-4 rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
              <p className="text-xs text-zinc-400">
                {lastLink.sent ? `Email sent to ${lastLink.email}. ` : "Email delivery failed or isn't configured. "}
                You can also share this one-time link directly:
              </p>
              <div className="mt-2 flex gap-2">
                <TextInput readOnly value={lastLink.url} aria-label="Invitation link" className="font-mono text-xs" onFocus={(e) => e.target.select()} />
                <Btn
                  type="button"
                  variant="outline"
                  onClick={() => navigator.clipboard.writeText(lastLink.url).then(() => toast.success("Link copied"), () => toast.error("Copy failed"))}
                >
                  <Copy className="h-3.5 w-3.5" /> Copy
                </Btn>
              </div>
            </div>
          )}
        </Panel>
      )}

      <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40">
        <div className="flex gap-1 overflow-x-auto border-b border-zinc-800/80 p-2" role="tablist">
          {STATUS_TABS.map((s) => (
            <button
              key={s || "all"}
              role="tab"
              aria-selected={tab === s}
              onClick={() => { setTab(s); setPage(1); }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium ${tab === s ? "bg-zinc-800 text-zinc-100" : "text-zinc-400 hover:text-zinc-200"}`}
            >
              {s ? s.charAt(0) + s.slice(1).toLowerCase() : "All"}
            </button>
          ))}
        </div>
        {list.error ? (
          <ErrorState error={list.error} onRetry={list.reload} />
        ) : !list.data ? (
          <SkeletonRows className="p-3" />
        ) : list.data.items.length === 0 ? (
          <EmptyState icon={Mail} title="No invitations" description={tab ? "Nothing with this status." : "Invitations you send will be tracked here."} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-b border-zinc-800/80 text-left text-xs text-zinc-500">
                    <th className="px-4 py-2.5 font-medium">Email</th>
                    <th className="px-3 py-2.5 font-medium">Role</th>
                    <th className="px-3 py-2.5 font-medium">Status</th>
                    <th className="px-3 py-2.5 font-medium">Invited by</th>
                    <th className="px-3 py-2.5 font-medium">Expires</th>
                    <th className="px-4 py-2.5 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {list.data.items.map((inv) => {
                    const manageable = canSend && me && grantableRoles(me.role).includes(inv.role);
                    return (
                      <tr key={inv.id} className="border-b border-zinc-800/50 last:border-0">
                        <td className="px-4 py-3">
                          <p className="text-zinc-100">{inv.email}</p>
                          <p className="text-xs text-zinc-500">Sent {timeAgo(inv.last_sent_at ?? inv.created_at)}{inv.send_count > 1 ? ` · ${inv.send_count}×` : ""}</p>
                        </td>
                        <td className="px-3 py-3"><RoleBadge role={inv.role} /></td>
                        <td className="px-3 py-3"><InvitationBadge status={inv.status} /></td>
                        <td className="px-3 py-3 text-xs text-zinc-400">{inv.invited_by?.name ?? "—"}</td>
                        <td className="px-3 py-3 text-xs text-zinc-400">
                          {inv.status === "ACCEPTED" ? `Accepted ${formatDate(inv.accepted_at)}` : formatDate(inv.expires_at)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1.5">
                            {manageable && (inv.status === "PENDING" || inv.status === "EXPIRED") && (
                              <Btn size="sm" variant="outline" onClick={() => resend(inv)} loading={busy === inv.id}>
                                <RotateCw className="h-3 w-3" /> Resend
                              </Btn>
                            )}
                            {manageable && inv.status === "PENDING" && (
                              <Btn size="sm" variant="danger" onClick={() => revoke(inv)} disabled={busy === inv.id}>
                                <XCircle className="h-3 w-3" /> Revoke
                              </Btn>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination page={list.data.page} totalPages={list.data.total_pages} count={list.data.count} onPage={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
