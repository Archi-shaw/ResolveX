"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Download, Lock, Paperclip, Pencil, Play, UserPlus, XCircle } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { api, downloadFile, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/hooks";
import { formatBytes, formatDateTime, formatDuration, humanize, timeAgo } from "@/lib/format";
import { PERMS } from "@/lib/roles";
import type { Attachment, Comment, Member, TicketDetail as TDetail, TicketEvent } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  Avatar,
  Btn,
  EmptyState,
  ErrorState,
  Field,
  Modal,
  Panel,
  PriorityBadge,
  Select,
  SkeletonRows,
  STATUS_LABEL,
  StatusBadge,
  TextArea,
} from "@/components/app/ui";
import { TicketForm } from "@/components/app/tickets/TicketForm";

const ACCEPT = ".png,.jpg,.jpeg,.gif,.webp,.pdf,.txt,.csv,.log,.md,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.json";

function eventText(e: TicketEvent) {
  const status = (v: string) => STATUS_LABEL[v as keyof typeof STATUS_LABEL] ?? v;
  switch (e.event_type) {
    case "CREATED":
      return "created the ticket";
    case "ASSIGNED":
      return e.from_value ? `reassigned from ${e.from_value} to ${e.to_value}` : `assigned to ${e.to_value}`;
    case "STATUS_CHANGED":
      return `moved ${status(e.from_value)} → ${status(e.to_value)}`;
    case "UPDATED": {
      const field = e.to_value.split(":")[0];
      const value = e.to_value.slice(field.length + 1);
      return `changed ${humanize(field)}${value && field !== "description" ? ` to ${field === "due_date" ? formatDateTime(value) : value}` : ""}`;
    }
    case "COMMENTED":
      return e.to_value === "internal" ? "added an internal note" : "commented";
    case "ATTACHMENT_ADDED":
      return `attached ${e.to_value}`;
    default:
      return humanize(e.event_type);
  }
}

export function TicketDetail({ backHref, backLabel }: { backHref: string; backLabel: string }) {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const { can, me } = useAuth();
  const toast = useToast();

  const ticket = useApi<TDetail>(`/api/v1/tickets/${id}/`);
  const comments = useApi<Comment[]>(`/api/v1/tickets/${id}/comments/`);
  const events = useApi<TicketEvent[]>(`/api/v1/tickets/${id}/activity/`);
  const attachments = useApi<Attachment[]>(`/api/v1/tickets/${id}/attachments/`);
  const canAssign = can(PERMS.TICKET_ASSIGN);
  const assignees = useApi<Member[]>(canAssign ? "/api/v1/tickets/assignees/" : null);

  const [editing, setEditing] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [assignee, setAssignee] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [internal, setInternal] = useState(false);
  const [posting, setPosting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const refreshAll = () => {
    void ticket.reload();
    void events.reload();
    window.dispatchEvent(new Event("rx:notifications"));
  };

  const act = async (action: "start" | "resolve" | "close") => {
    setBusy(action);
    try {
      await api(`/api/v1/tickets/${id}/${action}/`, { method: "POST" });
      toast.success({ start: "Work started", resolve: "Ticket resolved", close: "Ticket closed" }[action]);
      refreshAll();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const assign = async () => {
    if (!assignee) return;
    setBusy("assign");
    try {
      await api(`/api/v1/tickets/${id}/assign/`, { method: "POST", body: { assigned_to: Number(assignee) } });
      toast.success("Ticket assigned");
      setAssigning(false);
      setAssignee("");
      refreshAll();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const postComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setPosting(true);
    try {
      await api(`/api/v1/tickets/${id}/comments/`, { method: "POST", body: { message: message.trim(), is_internal: internal } });
      setMessage("");
      setInternal(false);
      void comments.reload();
      refreshAll();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setPosting(false);
    }
  };

  const upload = async (file: File) => {
    const form = new FormData();
    form.append("file", file);
    setUploading(true);
    try {
      await api(`/api/v1/tickets/${id}/attachments/`, { method: "POST", form });
      toast.success(`${file.name} uploaded`);
      void attachments.reload();
      void events.reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  if (ticket.error) {
    return (
      <div>
        <BackLink href={backHref} label={backLabel} />
        <Panel>
          <ErrorState error={ticket.error} onRetry={ticket.reload} />
        </Panel>
      </div>
    );
  }
  if (!ticket.data) {
    return (
      <div>
        <BackLink href={backHref} label={backLabel} />
        <SkeletonRows rows={8} />
      </div>
    );
  }

  const t = ticket.data;
  const closed = t.status === "CLOSED";

  return (
    <div>
      <BackLink href={backHref} label={backLabel} />

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
            <span className="tabular-nums">#{t.id}</span>
            <StatusBadge status={t.status} />
            <PriorityBadge priority={t.priority} />
          </div>
          <h1 className="text-xl font-semibold tracking-tight text-zinc-50">{t.title}</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Opened by {t.created_by.name} · {timeAgo(t.created_at)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {t.can_edit && (
            <Btn variant="outline" onClick={() => setEditing(true)}>
              <Pencil className="h-3.5 w-3.5" /> Edit
            </Btn>
          )}
          {t.actions.includes("assign") && (
            <Btn variant="outline" onClick={() => setAssigning(true)}>
              <UserPlus className="h-3.5 w-3.5" /> {t.assigned_to ? "Reassign" : "Assign"}
            </Btn>
          )}
          {t.actions.includes("start") && (
            <Btn onClick={() => act("start")} loading={busy === "start"}>
              <Play className="h-3.5 w-3.5" /> Start work
            </Btn>
          )}
          {t.actions.includes("resolve") && (
            <Btn onClick={() => act("resolve")} loading={busy === "resolve"}>
              <CheckCircle2 className="h-3.5 w-3.5" /> Mark resolved
            </Btn>
          )}
          {t.actions.includes("close") && (
            <Btn variant="subtle" onClick={() => act("close")} loading={busy === "close"}>
              <XCircle className="h-3.5 w-3.5" /> Close ticket
            </Btn>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-6">
          <Panel title="Description">
            <p className="whitespace-pre-wrap text-sm leading-6 text-zinc-300">{t.description}</p>
          </Panel>

          <Panel title="Conversation" description={can(PERMS.TICKET_INTERNAL_NOTE) ? "Internal notes are only visible to agents, managers and admins." : undefined}>
            {comments.error ? (
              <ErrorState error={comments.error} onRetry={comments.reload} />
            ) : !comments.data ? (
              <SkeletonRows rows={3} />
            ) : comments.data.length === 0 ? (
              <EmptyState title="No replies yet" description="Start the conversation below." />
            ) : (
              <ol className="space-y-4">
                {comments.data.map((c) => (
                  <li key={c.id} className="flex gap-3">
                    <Avatar name={c.author.name} className="mt-0.5 h-7 w-7" />
                    <div
                      className={cn(
                        "min-w-0 flex-1 rounded-lg border px-3.5 py-2.5",
                        c.is_internal ? "border-amber-500/20 bg-amber-500/5" : "border-zinc-800 bg-zinc-950/40"
                      )}
                    >
                      <div className="mb-1 flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-medium text-zinc-200">{c.author.id === me?.user.id ? "You" : c.author.name}</span>
                        {c.is_internal && (
                          <span className="inline-flex items-center gap-1 text-amber-300">
                            <Lock className="h-3 w-3" /> Internal note
                          </span>
                        )}
                        <span className="text-zinc-500" title={new Date(c.created_at).toLocaleString()}>
                          {timeAgo(c.created_at)}
                        </span>
                      </div>
                      <p className="whitespace-pre-wrap text-sm leading-6 text-zinc-300">{c.message}</p>
                    </div>
                  </li>
                ))}
              </ol>
            )}

            {!closed && can(PERMS.TICKET_COMMENT) && (
              <form onSubmit={postComment} className="mt-5 space-y-2 border-t border-zinc-800/80 pt-4">
                <label htmlFor="comment" className="sr-only">
                  Reply
                </label>
                <TextArea
                  id="comment"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={internal ? "Write an internal note (not visible to the requester)…" : "Write a reply…"}
                  className={internal ? "border-amber-500/30" : undefined}
                />
                <div className="flex items-center justify-between gap-3">
                  {can(PERMS.TICKET_INTERNAL_NOTE) ? (
                    <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-400">
                      <input type="checkbox" checked={internal} onChange={(e) => setInternal(e.target.checked)} className="accent-amber-400" />
                      Internal note
                    </label>
                  ) : (
                    <span />
                  )}
                  <Btn type="submit" size="sm" loading={posting} disabled={!message.trim()}>
                    {internal ? "Add note" : "Send reply"}
                  </Btn>
                </div>
              </form>
            )}
            {closed && <p className="mt-4 text-xs text-zinc-500">This ticket is closed. New replies are disabled.</p>}
          </Panel>
        </div>

        <aside className="space-y-6">
          <Panel title="Details" bodyClassName="p-0">
            <dl className="divide-y divide-zinc-800/70 text-sm">
              {[
                ["Assignee", t.assigned_to ? t.assigned_to.name : <span className="text-zinc-500">Unassigned</span>],
                ["Requester", t.created_by.name],
                ["Created", formatDateTime(t.created_at)],
                ["Updated", timeAgo(t.updated_at)],
                ["Due", t.due_date ? formatDateTime(t.due_date) : "—"],
                ["Assigned", formatDateTime(t.assigned_at)],
                ["Resolved", formatDateTime(t.resolved_at)],
                ["Resolution time", formatDuration(t.resolution_seconds)],
                ["Age", formatDuration(t.duration_seconds)],
              ].map(([k, v]) => (
                <div key={String(k)} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <dt className="text-xs text-zinc-500">{k}</dt>
                  <dd className="truncate text-right text-zinc-200">{v}</dd>
                </div>
              ))}
            </dl>
          </Panel>

          <Panel
            title="Attachments"
            actions={
              !closed && can(PERMS.TICKET_ATTACH) ? (
                <>
                  <input ref={fileRef} type="file" accept={ACCEPT} className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
                  <Btn size="sm" variant="outline" onClick={() => fileRef.current?.click()} loading={uploading}>
                    <Paperclip className="h-3.5 w-3.5" /> Upload
                  </Btn>
                </>
              ) : undefined
            }
          >
            {!attachments.data ? (
              <SkeletonRows rows={2} />
            ) : attachments.data.length === 0 ? (
              <p className="text-xs text-zinc-500">No files attached. Max 10 MB; images, PDFs, documents, logs and archives.</p>
            ) : (
              <ul className="space-y-2">
                {attachments.data.map((a) => (
                  <li key={a.id} className="flex items-center gap-2 rounded-md border border-zinc-800 px-2.5 py-2">
                    <Paperclip className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs text-zinc-200">{a.name}</p>
                      <p className="text-[11px] text-zinc-500">
                        {formatBytes(a.size)} · {a.uploaded_by?.name ?? "—"}
                      </p>
                    </div>
                    <button
                      className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
                      aria-label={`Download ${a.name}`}
                      onClick={() => downloadFile(a.download_url, a.name).catch((err) => toast.error(errorMessage(err)))}
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Activity">
            {!events.data ? (
              <SkeletonRows rows={3} />
            ) : (
              <ol className="relative space-y-3 border-l border-zinc-800 pl-4">
                {events.data.map((e) => (
                  <li key={e.id} className="relative text-xs">
                    <span className="absolute -left-[1.3rem] top-1 h-2 w-2 rounded-full bg-zinc-600 ring-4 ring-zinc-950" />
                    <p className="text-zinc-300">
                      <span className="font-medium text-zinc-100">{e.actor?.name ?? "System"}</span> {eventText(e)}
                    </p>
                    <p className="mt-0.5 text-zinc-500" title={new Date(e.created_at).toLocaleString()}>
                      {timeAgo(e.created_at)}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </aside>
      </div>

      <Modal open={editing} onClose={() => setEditing(false)} title={`Edit ticket #${t.id}`}>
        <TicketForm
          ticket={t}
          allowDueDate={can(PERMS.TICKET_UPDATE)}
          onCancel={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            toast.success("Ticket updated");
            refreshAll();
          }}
        />
      </Modal>

      <Modal
        open={assigning}
        onClose={() => setAssigning(false)}
        title={t.assigned_to ? "Reassign ticket" : "Assign ticket"}
        description="Only active agents, managers and admins of this organisation can be assigned."
        footer={
          <>
            <Btn variant="ghost" onClick={() => setAssigning(false)}>
              Cancel
            </Btn>
            <Btn onClick={assign} loading={busy === "assign"} disabled={!assignee}>
              Assign
            </Btn>
          </>
        }
      >
        <Field label="Assignee" htmlFor="assignee">
          <Select id="assignee" value={assignee} onChange={(e) => setAssignee(e.target.value)}>
            <option value="">Select a team member…</option>
            {assignees.data
              ?.filter((m) => m.user.id !== t.assigned_to?.id)
              .map((m) => (
                <option key={m.user.id} value={String(m.user.id)}>
                  {m.user.name} · {m.role.toLowerCase()}
                </option>
              ))}
          </Select>
        </Field>
      </Modal>
    </div>
  );
}

function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="mb-4 inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200">
      <ArrowLeft className="h-3.5 w-3.5" /> {label}
    </Link>
  );
}
