"use client";

import {
  CheckCircle2,
  AlertTriangle,
  Flame,
  Clock3,
  Filter,
  MoreVertical,
} from "lucide-react";

const stats = [
  {
    icon: <CheckCircle2 className="h-5 w-5 text-violet-300" />,
    value: "12",
    title: "My Open Tickets",
    status: "Active",
    danger: false,
  },
  {
    icon: <AlertTriangle className="h-5 w-5 text-red-300" />,
    value: "03",
    title: "SLA Breaches",
    status: "Critical",
    danger: true,
  },
  {
    icon: <Clock3 className="h-5 w-5 text-yellow-300" />,
    value: "28",
    title: "Resolved Today",
    status: "Daily",
    danger: false,
  },
  {
    icon: <Flame className="h-5 w-5 text-orange-300" />,
    value: "05",
    title: "High Priority",
    status: "Urgent",
    danger: false,
  },
];

const queue = [
  {
    id: "#RX-4922",
    title: "SSO Login failure on mobile app",
    requester: "John Doe",
    priority: "HIGH",
    time: "14m 20s",
    type: "danger",
  },
  {
    id: "#RX-4925",
    title: "API Rate limit adjustment request",
    requester: "Alice Smith",
    priority: "MEDIUM",
    time: "02h 45m",
    type: "warning",
  },
  {
    id: "#RX-4930",
    title: "Bulk export formatting issue",
    requester: "Elena Vance",
    priority: "LOW",
    time: "06h 12m",
    type: "low",
  },
];

const progress = [
  {
    title: "Ticket Resolution",
    value: "82%",
    width: "82%",
    color: "bg-violet-400",
  },
  {
    title: "Avg. Response Time",
    value: "95%",
    width: "95%",
    color: "bg-yellow-300",
  },
];

export default function PanelAdmin() {
  return (
    <main className="min-h-screen bg-[#050507] text-white">
      <section className="p-6">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          {stats.map((item) => (
            <StatCard key={item.title} {...item} />
          ))}
        </div>

        {/* Main Layout */}
        <div className="mt-5 grid grid-cols-[2fr_1fr] gap-5">
          {/* Queue */}
          <section className="rounded-2xl border border-white/10 bg-[#0b0b10]">
            <div className="flex items-center justify-between border-b border-white/5 px-6 py-5">
              <div>
                <h2 className="text-3xl font-semibold tracking-tight">
                  Assigned Work Queue
                </h2>

                <p className="mt-1 text-sm text-zinc-500">
                  Real-time support workload
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button className="rounded-lg border border-white/10 bg-white/[0.03] p-2 hover:bg-white/[0.05]">
                  <Filter className="h-4 w-4 text-zinc-400" />
                </button>

                <button className="rounded-lg border border-white/10 bg-white/[0.03] p-2 hover:bg-white/[0.05]">
                  <MoreVertical className="h-4 w-4 text-zinc-400" />
                </button>
              </div>
            </div>

            <div className="px-6 py-4">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5 text-left text-sm text-zinc-500">
                    <th className="pb-4">Ticket</th>
                    <th className="pb-4">Requester</th>
                    <th className="pb-4">Priority</th>
                    <th className="pb-4">Time Left</th>
                  </tr>
                </thead>

                <tbody>
                  {queue.map((ticket) => (
                    <QueueRow key={ticket.id} {...ticket} />
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Progress */}
          <section className="rounded-2xl border border-white/10 bg-[#0b0b10] p-6">
            <h2 className="text-4xl font-bold leading-tight">
              Weekly Goal
              <br />
              Progress
            </h2>

            <div className="mt-8 space-y-6">
              {progress.map((item) => (
                <ProgressItem key={item.title} {...item} />
              ))}
            </div>

            <div className="mt-8 rounded-xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-sm text-zinc-400">
                Tier 2 Performance
              </p>

              <p className="mt-1 text-xl font-semibold">
                Top 5% this month
              </p>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}

function StatCard({
  icon,
  value,
  title,
  status,
  danger,
}: {
  icon: React.ReactNode;
  value: string;
  title: string;
  status: string;
  danger?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border bg-[#0b0b10] p-5 ${
        danger ? "border-red-500/20" : "border-white/10"
      }`}
    >
      <div className="mb-5 flex items-center justify-between">
        {icon}

        <span
          className={`text-sm ${
            danger ? "text-red-300" : "text-zinc-500"
          }`}
        >
          {status}
        </span>
      </div>

      <h2 className="text-5xl font-bold tracking-tight">
        {value}
      </h2>

      <p className="mt-2 text-zinc-400">
        {title}
      </p>
    </div>
  );
}

function QueueRow({
  id,
  title,
  requester,
  priority,
  time,
  type,
}: {
  id: string;
  title: string;
  requester: string;
  priority: string;
  time: string;
  type: string;
}) {
  const priorityStyles =
    type === "danger"
      ? "bg-red-500/10 text-red-300"
      : type === "warning"
      ? "bg-yellow-500/10 text-yellow-300"
      : "bg-violet-500/10 text-violet-300";

  return (
    <tr className="border-b border-white/5 last:border-none">
      <td className="py-5">
        <p className="font-medium text-violet-300">
          {id}
        </p>

        <p className="mt-1 text-sm text-zinc-500">
          {title}
        </p>
      </td>

      <td className="text-zinc-300">
        {requester}
      </td>

      <td>
        <span
          className={`rounded-md px-2 py-1 text-xs font-medium ${priorityStyles}`}
        >
          {priority}
        </span>
      </td>

      <td
        className={`text-sm ${
          type === "danger"
            ? "text-red-300"
            : "text-zinc-400"
        }`}
      >
        {time}
      </td>
    </tr>
  );
}

function ProgressItem({
  title,
  value,
  width,
  color,
}: {
  title: string;
  value: string;
  width: string;
  color: string;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm text-zinc-400">
          {title}
        </span>

        <span className="text-sm font-medium">
          {value}
        </span>
      </div>

      <div className="h-2 rounded-full bg-white/10">
        <div
          style={{ width }}
          className={`h-full rounded-full ${color}`}
        />
      </div>
    </div>
  );
}