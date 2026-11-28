"use client";

import Link from "next/link";
import { AlertTriangle, BarChart3, CheckCircle2, Clock, Inbox, ListChecks, Mail, Plus, Timer, Users } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useApi } from "@/lib/hooks";
import { formatDuration, timeAgo } from "@/lib/format";
import { PERMS, ticketPath } from "@/lib/roles";
import type { Analytics, AuditLog, Notification, Paginated, Ticket } from "@/lib/types";
import {
  Btn,
  EmptyState,
  ErrorState,
  PageHeader,
  Panel,
  PriorityBadge,
  SkeletonRows,
  StatCard,
  STATUS_LABEL,
  StatusBadge,
} from "@/components/app/ui";
import { BarList, PRIORITY_COLORS, STATUS_COLORS, TrendChart } from "@/components/app/charts";
import { humanize } from "@/lib/format";

type Props = { base: string; ticketsHref: string; createHref?: string };

export function Dashboard({ base, ticketsHref, createHref }: Props) {
  const { me, can } = useAuth();
  const stats = useApi<Analytics>("/api/v1/analytics/overview/");
  const scope = can(PERMS.TICKET_VIEW_ALL) ? {} : me?.role === "AGENT" ? { assigned_to: "me" } : { created_by: "me" };
  const recent = useApi<Paginated<Ticket>>("/api/v1/tickets/", { page_size: 6, sort: "-updated_at", ...scope });
  const activity = useApi<Paginated<AuditLog>>(can(PERMS.AUDIT_VIEW) ? "/api/v1/audit-logs/" : null, { page_size: 8 });
  const notes = useApi<Paginated<Notification>>(!can(PERMS.AUDIT_VIEW) ? "/api/v1/notifications/" : null, { page_size: 8 });

  const firstName = me?.user.first_name || me?.user.name || "";
  const s = stats.data;
  const personal = s?.scope === "personal";

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back${firstName ? `, ${firstName}` : ""}`}
        description={
          personal
            ? `Your tickets in ${me?.organisation.name} over the last 30 days.`
            : `Operational overview for ${me?.organisation.name} · last 30 days.`
        }
        actions={
          <>
            {createHref && can(PERMS.TICKET_CREATE) && (
              <Link href={createHref}>
                <Btn>
                  <Plus className="h-4 w-4" /> New ticket
                </Btn>
              </Link>
            )}
            {can(PERMS.INVITATION_SEND) && (
              <Link href={`${base}/invite`}>
                <Btn variant="outline">
                  <Mail className="h-4 w-4" /> Invite
                </Btn>
              </Link>
            )}
            {can(PERMS.ANALYTICS_VIEW) && (
              <Link href={`${base}/analytics`}>
                <Btn variant="outline">
                  <BarChart3 className="h-4 w-4" /> Analytics
                </Btn>
              </Link>
            )}
          </>
        }
      />

      {stats.error ? (
        <Panel>
          <ErrorState error={stats.error} onRetry={stats.reload} />
        </Panel>
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard label={personal ? "My tickets" : "Total tickets"} value={s ? s.totals.total : "—"} icon={Inbox} hint={s ? `${s.totals.open} open, unassigned: ${s.totals.unassigned_open}` : undefined} />
          <StatCard label="In progress" value={s ? s.totals.in_progress + s.totals.assigned : "—"} icon={Clock} tone="amber" hint={s ? `${s.totals.assigned} assigned, not started` : undefined} />
          <StatCard label="Resolved / closed" value={s ? s.totals.resolved + s.totals.closed : "—"} icon={CheckCircle2} tone="emerald" hint={s ? `${s.totals.closed} closed` : undefined} />
          <StatCard
            label="Avg. resolution"
            value={s ? formatDuration(s.avg_resolution_seconds) : "—"}
            icon={Timer}
            tone="violet"
            hint={s && s.totals.overdue ? `${s.totals.overdue} overdue` : s ? "No overdue tickets" : undefined}
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Ticket volume" description="Created vs resolved per day" className="lg:col-span-2">
          {!s ? <SkeletonRows rows={4} /> : s.totals.total === 0 && s.trend.every((d) => !d.resolved) ? (
            <EmptyState title="No tickets in this period" description="The trend appears once tickets are raised." />
          ) : (
            <TrendChart data={s.trend} />
          )}
        </Panel>
        <Panel title="By status">
          {!s ? <SkeletonRows rows={4} /> : <BarList data={s.by_status} colors={STATUS_COLORS} labels={STATUS_LABEL} />}
          {s && (
            <>
              <h3 className="mb-2 mt-6 text-xs font-medium text-zinc-400">By priority</h3>
              <BarList data={s.by_priority} colors={PRIORITY_COLORS} labels={{ LOW: "Low", MEDIUM: "Medium", HIGH: "High", URGENT: "Urgent" }} />
            </>
          )}
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel
          title={me?.role === "AGENT" ? "My recent tasks" : personal ? "My recent tickets" : "Recently updated tickets"}
          className="lg:col-span-2"
          bodyClassName="p-0"
          actions={
            <Link href={ticketsHref} className="text-xs text-violet-300 hover:text-violet-200">
              View all
            </Link>
          }
        >
          {recent.error ? (
            <ErrorState error={recent.error} onRetry={recent.reload} />
          ) : !recent.data ? (
            <SkeletonRows rows={4} className="p-4" />
          ) : recent.data.items.length === 0 ? (
            <EmptyState icon={ListChecks} title="Nothing here yet" description="Tickets you have access to will appear here." />
          ) : (
            <ul className="divide-y divide-zinc-800/70">
              {recent.data.items.map((t) => (
                <li key={t.id}>
                  <Link href={ticketPath(base, t.id)} className="flex items-center gap-3 px-4 py-3 hover:bg-zinc-800/30">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-zinc-100">{t.title}</p>
                      <p className="mt-0.5 text-xs text-zinc-500">
                        #{t.id} · {t.assigned_to ? t.assigned_to.name : "Unassigned"} · updated {timeAgo(t.updated_at)}
                      </p>
                    </div>
                    <PriorityBadge priority={t.priority} />
                    <StatusBadge status={t.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title={can(PERMS.AUDIT_VIEW) ? "Recent activity" : "Latest notifications"}>
          {can(PERMS.AUDIT_VIEW) ? (
            !activity.data ? (
              <SkeletonRows rows={5} />
            ) : activity.data.items.length === 0 ? (
              <EmptyState title="No activity yet" />
            ) : (
              <ul className="space-y-3">
                {activity.data.items.map((a) => (
                  <li key={a.id} className="text-xs">
                    <p className="text-zinc-300">
                      <span className="font-medium text-zinc-100">{a.actor?.name ?? "System"}</span> · {humanize(a.action)}
                      {a.resource_type === "ticket" && a.resource_id && (
                        <Link href={ticketPath(base, Number(a.resource_id))} className="ml-1 text-violet-300 hover:underline">
                          #{a.resource_id}
                        </Link>
                      )}
                    </p>
                    <p className="mt-0.5 text-zinc-500">{timeAgo(a.created_at)}</p>
                  </li>
                ))}
              </ul>
            )
          ) : !notes.data ? (
            <SkeletonRows rows={5} />
          ) : notes.data.items.length === 0 ? (
            <EmptyState title="You're all caught up" description="Updates on your tickets will appear here." />
          ) : (
            <ul className="space-y-3">
              {notes.data.items.map((n) => (
                <li key={n.id} className="text-xs">
                  <p className={n.is_read ? "text-zinc-400" : "font-medium text-zinc-100"}>
                    {n.ticket_id ? (
                      <Link href={ticketPath(base, n.ticket_id)} className="hover:underline">
                        {n.title}
                      </Link>
                    ) : (
                      n.title
                    )}
                  </p>
                  <p className="mt-0.5 text-zinc-500">{timeAgo(n.created_at)}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      {s && !personal && s.totals.unassigned_open > 0 && can(PERMS.TICKET_ASSIGN) && (
        <div className="flex items-center gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-sm text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span className="flex-1">
            {s.totals.unassigned_open} open ticket{s.totals.unassigned_open === 1 ? " is" : "s are"} waiting for an assignee.
          </span>
          <Link href={`${ticketsHref}`} className="text-xs font-medium text-amber-100 underline-offset-2 hover:underline">
            Triage now
          </Link>
        </div>
      )}
      {s && !personal && s.members !== null && (
        <p className="flex items-center gap-1.5 text-xs text-zinc-500">
          <Users className="h-3.5 w-3.5" /> {s.members} active member{s.members === 1 ? "" : "s"} in this organisation
        </p>
      )}
    </div>
  );
}
