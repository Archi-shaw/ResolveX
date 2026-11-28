"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { api, errorMessage } from "@/lib/api";
import { useApi, useDebounced } from "@/lib/hooks";
import { formatDate, timeAgo } from "@/lib/format";
import { PERMS, ROLE_LABEL } from "@/lib/roles";
import type { Member, Paginated, Role } from "@/lib/types";
import { Avatar, Badge, Btn, EmptyState, ErrorState, Modal, PageHeader, Pagination, RoleBadge, Select, SkeletonRows, TextInput } from "@/components/app/ui";

const ROLES: Role[] = ["ADMIN", "MANAGER", "AGENT", "USER"];

export function UsersPage({ title = "Users", description }: { title?: string; description?: string }) {
  const { me, can } = useAuth();
  const toast = useToast();
  const manage = can(PERMS.USER_MANAGE);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<{ member: Member; kind: "role" | "status"; role?: Role } | null>(null);
  const [saving, setSaving] = useState(false);
  const debounced = useDebounced(search);
  const { data, error, loading, reload } = useApi<Paginated<Member>>("/api/v1/users/", { page, search: debounced, role, status });

  const confirm = async () => {
    if (!pending) return;
    setSaving(true);
    try {
      if (pending.kind === "role") {
        await api(`/api/v1/users/${pending.member.id}/role/`, { method: "PATCH", body: { role: pending.role } });
        toast.success(`${pending.member.user.name} is now ${ROLE_LABEL[pending.role!]}`);
      } else {
        await api(`/api/v1/users/${pending.member.id}/status/`, { method: "PATCH", body: { is_active: !pending.member.is_active } });
        toast.success(`${pending.member.user.name} ${pending.member.is_active ? "deactivated" : "reactivated"}`);
      }
      setPending(null);
      void reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title={title}
        description={description ?? (manage ? "Manage who belongs to your organisation and what they can do." : "People in your organisation.")}
      />
      <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40">
        <div className="flex flex-col gap-2 border-b border-zinc-800/80 p-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <TextInput aria-label="Search members" placeholder="Search by name or email" className="pl-9" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <Select aria-label="Filter by role" value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} className="sm:w-36">
            <option value="">All roles</option>
            {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
          </Select>
          <Select aria-label="Filter by status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="sm:w-36">
            <option value="">Any status</option>
            <option value="active">Active</option>
            <option value="inactive">Deactivated</option>
          </Select>
        </div>
        {error ? (
          <ErrorState error={error} onRetry={reload} />
        ) : !data ? (
          <SkeletonRows className="p-3" />
        ) : data.items.length === 0 ? (
          <EmptyState title="No members found" description="Try a different search or filter." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className={`w-full min-w-[680px] text-sm ${loading ? "opacity-60" : ""}`}>
                <thead>
                  <tr className="border-b border-zinc-800/80 text-left text-xs text-zinc-500">
                    <th className="px-4 py-2.5 font-medium">Member</th>
                    <th className="px-3 py-2.5 font-medium">Role</th>
                    <th className="px-3 py-2.5 font-medium">Status</th>
                    <th className="px-3 py-2.5 font-medium">Joined</th>
                    <th className="px-3 py-2.5 font-medium">Last sign-in</th>
                    {manage && <th className="px-4 py-2.5 text-right font-medium">Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((m) => {
                    const self = m.user.id === me?.user.id;
                    return (
                      <tr key={m.id} className="border-b border-zinc-800/50 last:border-0">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar name={m.user.name} className="h-8 w-8" />
                            <div className="min-w-0">
                              <p className="truncate text-zinc-100">{m.user.name}{self && <span className="ml-1.5 text-xs text-zinc-500">(you)</span>}</p>
                              <p className="truncate text-xs text-zinc-500">{m.user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          {manage && !self ? (
                            <Select
                              aria-label={`Role for ${m.user.email}`}
                              value={m.role}
                              className="h-8 w-32 text-xs"
                              onChange={(e) => setPending({ member: m, kind: "role", role: e.target.value as Role })}
                            >
                              {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                            </Select>
                          ) : (
                            <RoleBadge role={m.role} />
                          )}
                        </td>
                        <td className="px-3 py-3">
                          {m.is_active ? (
                            <Badge className="bg-emerald-500/10 text-emerald-300 ring-emerald-500/20">Active</Badge>
                          ) : (
                            <Badge className="bg-zinc-500/10 text-zinc-400 ring-zinc-500/20">Deactivated</Badge>
                          )}
                        </td>
                        <td className="px-3 py-3 text-xs text-zinc-400">{formatDate(m.joined_at)}</td>
                        <td className="px-3 py-3 text-xs text-zinc-400">{m.last_login ? timeAgo(m.last_login) : "Never"}</td>
                        {manage && (
                          <td className="px-4 py-3 text-right">
                            {!self && (
                              <Btn size="sm" variant={m.is_active ? "danger" : "outline"} onClick={() => setPending({ member: m, kind: "status" })}>
                                {m.is_active ? "Deactivate" : "Reactivate"}
                              </Btn>
                            )}
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination page={data.page} totalPages={data.total_pages} count={data.count} onPage={setPage} />
          </>
        )}
      </div>

      <Modal
        open={!!pending}
        onClose={() => setPending(null)}
        title={pending?.kind === "role" ? "Change role" : pending?.member.is_active ? "Deactivate member" : "Reactivate member"}
        footer={
          <>
            <Btn variant="ghost" onClick={() => setPending(null)}>Cancel</Btn>
            <Btn variant={pending?.kind === "status" && pending.member.is_active ? "danger" : "primary"} onClick={confirm} loading={saving}>
              Confirm
            </Btn>
          </>
        }
      >
        {pending && (
          <p className="text-sm text-zinc-300">
            {pending.kind === "role" ? (
              <>Change <b>{pending.member.user.name}</b> from {ROLE_LABEL[pending.member.role]} to <b>{ROLE_LABEL[pending.role!]}</b>? Their permissions update immediately and the change is recorded in the audit log.</>
            ) : pending.member.is_active ? (
              <><b>{pending.member.user.name}</b> will lose access to this organisation immediately. Tickets and history are kept.</>
            ) : (
              <><b>{pending.member.user.name}</b> will regain access with the {ROLE_LABEL[pending.member.role]} role.</>
            )}
          </p>
        )}
      </Modal>
    </div>
  );
}
