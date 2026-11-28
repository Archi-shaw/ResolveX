"use client";

import { useState } from "react";
import { CheckCircle2, Clock, Inbox, Scale, Timer } from "lucide-react";
import { useApi } from "@/lib/hooks";
import { formatDuration } from "@/lib/format";
import type { Analytics } from "@/lib/types";
import { BarList, PRIORITY_COLORS, STATUS_COLORS, TrendChart } from "@/components/app/charts";
import { EmptyState, ErrorState, PageHeader, Panel, Select, SkeletonRows, StatCard, STATUS_LABEL, TextInput } from "@/components/app/ui";

function isoDaysAgo(days: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

export function AnalyticsPage() {
  const [preset, setPreset] = useState("30");
  const [from, setFrom] = useState(isoDaysAgo(29));
  const [to, setTo] = useState(isoDaysAgo(0));
  const { data, error, loading, reload } = useApi<Analytics>("/api/v1/analytics/overview/", { date_from: from, date_to: to });

  const applyPreset = (value: string) => {
    setPreset(value);
    if (value !== "custom") {
      setFrom(isoDaysAgo(Number(value) - 1));
      setTo(isoDaysAgo(0));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Live metrics computed from your organisation's tickets."
        actions={
          <div className="flex flex-wrap items-end gap-2">
            <Select aria-label="Date range" value={preset} onChange={(e) => applyPreset(e.target.value)} className="w-40">
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
              <option value="custom">Custom range</option>
            </Select>
            {preset === "custom" && (
              <>
                <TextInput aria-label="From" type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} className="w-40" />
                <TextInput aria-label="To" type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} className="w-40" />
              </>
            )}
          </div>
        }
      />

      {error ? (
        <Panel>
          <ErrorState error={error} onRetry={reload} />
        </Panel>
      ) : !data ? (
        <SkeletonRows rows={8} />
      ) : (
        <div className={loading ? "space-y-6 opacity-70 transition-opacity" : "space-y-6"}>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <StatCard label="Total tickets" value={data.totals.total} icon={Inbox} />
            <StatCard label="Open" value={data.totals.open} icon={Clock} tone="sky" hint={`${data.totals.unassigned_open} unassigned`} />
            <StatCard label="In progress" value={data.totals.in_progress} icon={Clock} tone="amber" hint={`${data.totals.assigned} assigned`} />
            <StatCard label="Resolved · closed" value={`${data.totals.resolved} · ${data.totals.closed}`} icon={CheckCircle2} tone="emerald" />
            <StatCard label="Avg. resolution" value={formatDuration(data.avg_resolution_seconds)} icon={Timer} tone="violet" />
          </div>

          {data.totals.total === 0 ? (
            <Panel>
              <EmptyState title="No tickets in this date range" description="Pick a wider range, or come back once tickets have been raised." />
            </Panel>
          ) : (
            <>
              <Panel title="Ticket trend" description={`${data.date_from} → ${data.date_to}`}>
                <TrendChart data={data.trend} height={220} />
              </Panel>
              <div className="grid gap-6 md:grid-cols-3">
                <Panel title="By status">
                  <BarList data={data.by_status} colors={STATUS_COLORS} labels={STATUS_LABEL} />
                </Panel>
                <Panel title="By priority">
                  <BarList data={data.by_priority} colors={PRIORITY_COLORS} labels={{ LOW: "Low", MEDIUM: "Medium", HIGH: "High", URGENT: "Urgent" }} />
                </Panel>
                <Panel title="Open vs closed">
                  <div className="flex items-center gap-3">
                    <Scale className="h-5 w-5 text-zinc-500" />
                    <p className="text-2xl font-semibold tabular-nums text-zinc-50">
                      {data.open_vs_closed.open} : {data.open_vs_closed.closed}
                    </p>
                  </div>
                  <p className="mt-2 text-xs text-zinc-500">
                    {data.open_vs_closed.ratio === null
                      ? "No tickets resolved or closed in this period."
                      : `${data.open_vs_closed.ratio} open for every resolved/closed ticket.`}
                  </p>
                  <p className="mt-4 text-xs text-zinc-500">Overdue: <span className="text-zinc-300">{data.totals.overdue}</span></p>
                </Panel>
              </div>
            </>
          )}

          <Panel title="Agent performance" description="Tickets created in the selected range, grouped by current assignee." bodyClassName="p-0">
            {data.agents.length === 0 ? (
              <EmptyState title="No assigned tickets in this range" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-sm">
                  <thead>
                    <tr className="border-b border-zinc-800/80 text-left text-xs text-zinc-500">
                      <th className="px-4 py-2.5 font-medium">Agent</th>
                      <th className="px-3 py-2.5 text-right font-medium">Assigned</th>
                      <th className="px-3 py-2.5 text-right font-medium">In progress</th>
                      <th className="px-3 py-2.5 text-right font-medium">Resolved</th>
                      <th className="px-4 py-2.5 text-right font-medium">Avg. resolution</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.agents.map((a) => (
                      <tr key={a.user_id} className="border-b border-zinc-800/50 last:border-0">
                        <td className="px-4 py-3">
                          <p className="text-zinc-100">{a.name}</p>
                          <p className="text-xs text-zinc-500">{a.email}</p>
                        </td>
                        <td className="px-3 py-3 text-right tabular-nums text-zinc-300">{a.assigned}</td>
                        <td className="px-3 py-3 text-right tabular-nums text-zinc-300">{a.in_progress}</td>
                        <td className="px-3 py-3 text-right tabular-nums text-zinc-300">{a.resolved}</td>
                        <td className="px-4 py-3 text-right tabular-nums text-zinc-300">{formatDuration(a.avg_resolution_seconds)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </div>
      )}
    </div>
  );
}
