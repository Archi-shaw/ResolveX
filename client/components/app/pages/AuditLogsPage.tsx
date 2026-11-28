"use client";

import { Fragment, useState } from "react";
import { ChevronDown, ChevronRight, ScrollText } from "lucide-react";
import { useApi, useDebounced } from "@/lib/hooks";
import { formatDateTime, humanize } from "@/lib/format";
import type { AuditLog, Paginated } from "@/lib/types";
import { EmptyState, ErrorState, PageHeader, Pagination, Select, SkeletonRows, TextInput } from "@/components/app/ui";

function Diff({ log }: { log: AuditLog }) {
  const keys = Array.from(new Set([...Object.keys(log.before ?? {}), ...Object.keys(log.after ?? {})]));
  const meta = Object.entries(log.metadata ?? {});
  return (
    <div className="grid gap-4 px-4 pb-4 text-xs sm:grid-cols-2">
      {keys.length > 0 && (
        <div>
          <p className="mb-1.5 font-medium text-zinc-400">Changes</p>
          <ul className="space-y-1">
            {keys.map((k) => (
              <li key={k} className="font-mono text-zinc-400">
                <span className="text-zinc-300">{k}</span>:{" "}
                {log.before && k in log.before && <span className="text-red-300 line-through">{String(log.before[k] ?? "∅")}</span>}{" "}
                {log.after && k in log.after && <span className="text-emerald-300">{String(log.after[k] ?? "∅")}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
      <div>
        <p className="mb-1.5 font-medium text-zinc-400">Context</p>
        <ul className="space-y-1 font-mono text-zinc-400">
          <li>resource: {log.resource_type}{log.resource_id ? ` #${log.resource_id}` : ""}</li>
          {log.ip_address && <li>ip: {log.ip_address}</li>}
          {meta.map(([k, v]) => <li key={k}>{k}: {typeof v === "object" ? JSON.stringify(v) : String(v)}</li>)}
        </ul>
      </div>
    </div>
  );
}

export function AuditLogsPage() {
  const [action, setAction] = useState("");
  const [search, setSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<number | null>(null);
  const debounced = useDebounced(search);
  const actions = useApi<string[]>("/api/v1/audit-logs/actions/");
  const { data, error, loading, reload } = useApi<Paginated<AuditLog>>("/api/v1/audit-logs/", {
    page, action, search: debounced, date_from: from, date_to: to,
  });

  return (
    <div>
      <PageHeader title="Audit logs" description="Append-only record of security and business events in your organisation." />
      <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40">
        <div className="grid gap-2 border-b border-zinc-800/80 p-3 sm:grid-cols-2 lg:grid-cols-4">
          <TextInput aria-label="Search by actor email" placeholder="Search actor email or action" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          <Select aria-label="Filter by action" value={action} onChange={(e) => { setAction(e.target.value); setPage(1); }}>
            <option value="">All actions</option>
            {actions.data?.map((a) => <option key={a} value={a}>{a}</option>)}
          </Select>
          <TextInput aria-label="From date" type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} />
          <TextInput aria-label="To date" type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} />
        </div>
        {error ? (
          <ErrorState error={error} onRetry={reload} />
        ) : !data ? (
          <SkeletonRows className="p-3" rows={8} />
        ) : data.items.length === 0 ? (
          <EmptyState icon={ScrollText} title="No audit events" description="Events matching these filters will appear here." />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className={`w-full min-w-[720px] text-sm ${loading ? "opacity-60" : ""}`}>
                <thead>
                  <tr className="border-b border-zinc-800/80 text-left text-xs text-zinc-500">
                    <th className="w-8 px-3 py-2.5" />
                    <th className="px-3 py-2.5 font-medium">Time</th>
                    <th className="px-3 py-2.5 font-medium">Actor</th>
                    <th className="px-3 py-2.5 font-medium">Action</th>
                    <th className="px-4 py-2.5 font-medium">Resource</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((log) => (
                    <Fragment key={log.id}>
                      <tr className="cursor-pointer border-b border-zinc-800/50 hover:bg-zinc-800/30" onClick={() => setOpen(open === log.id ? null : log.id)}>
                        <td className="px-3 py-3 text-zinc-500">
                          {open === log.id ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-xs text-zinc-400">{formatDateTime(log.created_at)}</td>
                        <td className="px-3 py-3 text-zinc-300">{log.actor?.email ?? "System"}</td>
                        <td className="px-3 py-3">
                          <span className="font-mono text-xs text-zinc-200">{log.action}</span>
                          <span className="ml-2 text-xs text-zinc-500">{humanize(log.action)}</span>
                        </td>
                        <td className="px-4 py-3 text-xs text-zinc-400">{log.resource_type}{log.resource_id ? ` #${log.resource_id}` : ""}</td>
                      </tr>
                      {open === log.id && (
                        <tr className="border-b border-zinc-800/50 bg-zinc-950/40">
                          <td colSpan={5} className="pt-3"><Diff log={log} /></td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={data.page} totalPages={data.total_pages} count={data.count} onPage={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
