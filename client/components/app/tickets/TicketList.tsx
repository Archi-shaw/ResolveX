"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MessageSquare, Plus, Search } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { useApi, useDebounced } from "@/lib/hooks";
import { formatDate, timeAgo } from "@/lib/format";
import { PERMS, ticketPath } from "@/lib/roles";
import type { Member, Paginated, Ticket } from "@/lib/types";
import {
  Avatar,
  Btn,
  EmptyState,
  ErrorState,
  Modal,
  PageHeader,
  Pagination,
  PriorityBadge,
  Select,
  SkeletonRows,
  STATUS_LABEL,
  StatusBadge,
  TextInput,
} from "@/components/app/ui";
import { PRIORITIES, TicketForm } from "@/components/app/tickets/TicketForm";

const STATUSES = ["OPEN", "ASSIGNED", "IN_PROGRESS", "RESOLVED", "CLOSED"] as const;

type Props = {
  base: string;
  title: string;
  description: string;
  /** fixed filters, e.g. { assigned_to: "me" } */
  scope?: Record<string, string>;
  showAssigneeFilter?: boolean;
  compact?: boolean;
};

export function TicketList({ base, title, description, scope, showAssigneeFilter, compact }: Props) {
  const { can } = useAuth();
  const toast = useToast();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [assignee, setAssignee] = useState("");
  const [sort, setSort] = useState("-created_at");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const debounced = useDebounced(search);

  const { data, error, loading, reload } = useApi<Paginated<Ticket>>("/api/v1/tickets/", {
    page,
    page_size: 15,
    search: debounced,
    status,
    priority,
    assigned_to: assignee,
    sort,
    ...scope,
  });
  const assignees = useApi<Member[]>(showAssigneeFilter && can(PERMS.TICKET_ASSIGN) ? "/api/v1/tickets/assignees/" : null);

  const resetPage = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setPage(1);
  };
  const filtered = !!(debounced || status || priority || assignee);

  return (
    <div>
      {!compact && (
        <PageHeader
          title={title}
          description={description}
          actions={
            can(PERMS.TICKET_CREATE) && (
              <Btn onClick={() => setCreating(true)}>
                <Plus className="h-4 w-4" /> New ticket
              </Btn>
            )
          }
        />
      )}

      <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40">
        <div className="flex flex-col gap-2 border-b border-zinc-800/80 p-3 xl:flex-row xl:items-center">
          <div className="relative min-w-0 flex-1 xl:min-w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <TextInput
              aria-label="Search tickets"
              placeholder="Search by title, description or #id"
              className="pl-9"
              value={search}
              onChange={(e) => resetPage(setSearch)(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4 xl:flex">
            <Select aria-label="Filter by status" value={status} onChange={(e) => resetPage(setStatus)(e.target.value)} className="xl:w-36">
              <option value="">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </Select>
            <Select aria-label="Filter by priority" value={priority} onChange={(e) => resetPage(setPriority)(e.target.value)} className="xl:w-36">
              <option value="">All priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p.charAt(0) + p.slice(1).toLowerCase()}
                </option>
              ))}
            </Select>
            {showAssigneeFilter && can(PERMS.TICKET_ASSIGN) && (
              <Select aria-label="Filter by assignee" value={assignee} onChange={(e) => resetPage(setAssignee)(e.target.value)} className="xl:w-44">
                <option value="">Any assignee</option>
                <option value="unassigned">Unassigned</option>
                <option value="me">Assigned to me</option>
                {assignees.data?.map((m) => (
                  <option key={m.user.id} value={String(m.user.id)}>
                    {m.user.name}
                  </option>
                ))}
              </Select>
            )}
            <Select aria-label="Sort" value={sort} onChange={(e) => resetPage(setSort)(e.target.value)} className="xl:w-40">
              <option value="-created_at">Newest first</option>
              <option value="created_at">Oldest first</option>
              <option value="-updated_at">Recently updated</option>
              <option value="-priority">Priority: high → low</option>
              <option value="priority">Priority: low → high</option>
              <option value="due_date">Due date</option>
            </Select>
          </div>
        </div>

        {error ? (
          <ErrorState error={error} onRetry={reload} />
        ) : loading && !data ? (
          <SkeletonRows className="p-3" rows={6} />
        ) : !data || data.items.length === 0 ? (
          <EmptyState
            title={filtered ? "No tickets match these filters" : "No tickets yet"}
            description={filtered ? "Try clearing a filter or searching for something else." : "New tickets will show up here as soon as they are raised."}
            action={
              !filtered && can(PERMS.TICKET_CREATE) ? (
                <Btn size="sm" onClick={() => setCreating(true)}>
                  <Plus className="h-3.5 w-3.5" /> Create the first ticket
                </Btn>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-b border-zinc-800/80 text-left text-xs text-zinc-500">
                    <th className="px-4 py-2.5 font-medium">Ticket</th>
                    <th className="px-3 py-2.5 font-medium">Status</th>
                    <th className="px-3 py-2.5 font-medium">Priority</th>
                    <th className="px-3 py-2.5 font-medium">Assignee</th>
                    <th className="px-3 py-2.5 font-medium">Requester</th>
                    <th className="px-4 py-2.5 text-right font-medium">Created</th>
                  </tr>
                </thead>
                <tbody className={loading ? "opacity-60" : undefined}>
                  {data.items.map((t) => (
                    <tr
                      key={t.id}
                      className="cursor-pointer border-b border-zinc-800/50 last:border-0 hover:bg-zinc-800/30"
                      onClick={() => router.push(ticketPath(base, t.id))}
                    >
                      <td className="max-w-[22rem] px-4 py-3">
                        <Link href={ticketPath(base, t.id)} className="block truncate font-medium text-zinc-100 hover:text-violet-200" onClick={(e) => e.stopPropagation()}>
                          {t.title}
                        </Link>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-zinc-500">
                          <span className="tabular-nums">#{t.id}</span>
                          {!!t.comment_count && (
                            <span className="flex items-center gap-1">
                              <MessageSquare className="h-3 w-3" /> {t.comment_count}
                            </span>
                          )}
                          {t.due_date && <span>Due {formatDate(t.due_date)}</span>}
                        </div>
                      </td>
                      <td className="px-3 py-3"><StatusBadge status={t.status} /></td>
                      <td className="px-3 py-3"><PriorityBadge priority={t.priority} /></td>
                      <td className="px-3 py-3">
                        {t.assigned_to ? (
                          <span className="flex items-center gap-2 text-zinc-300">
                            <Avatar name={t.assigned_to.name} /> <span className="truncate">{t.assigned_to.name}</span>
                          </span>
                        ) : (
                          <span className="text-xs text-zinc-500">Unassigned</span>
                        )}
                      </td>
                      <td className="max-w-[10rem] truncate px-3 py-3 text-zinc-400">{t.created_by.name}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-right text-xs text-zinc-500" title={new Date(t.created_at).toLocaleString()}>
                        {timeAgo(t.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={data.page} totalPages={data.total_pages} count={data.count} onPage={setPage} />
          </>
        )}
      </div>

      <Modal open={creating} onClose={() => setCreating(false)} title="New ticket" description="Describe the issue. You'll be notified as it progresses.">
        <TicketForm
          allowDueDate={can(PERMS.TICKET_UPDATE)}
          onCancel={() => setCreating(false)}
          onSaved={(t) => {
            setCreating(false);
            toast.success(`Ticket #${t.id} created`);
            router.push(ticketPath(base, t.id));
          }}
        />
      </Modal>
    </div>
  );
}
