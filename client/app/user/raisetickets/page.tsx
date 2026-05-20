// app/page.tsx
import { CirclePlus, Hourglass, Ticket, CheckCircle2 } from "lucide-react";

const stats = [
  {
    label: "Total Tickets",
    value: "1,284",
    note: "↗ 12% from last month",
    meta: "Lifetime",
    icon: Ticket,
  },
  {
    label: "Active Requests",
    value: "03",
    note: "↕ 2 urgent escalations",
    meta: "Current",
    icon: Hourglass,
  },
  {
    label: "Resolved Issues",
    value: "1,281",
    note: "⟳ Average resolution: 4.2h",
    meta: "Success Rate",
    icon: CheckCircle2,
  },
];

const tickets = [
  {
    id: "#RX-8291",
    subject: "Database connection latency in production",
    status: "In Progress",
    lastActivity: "12 mins ago",
  },
  {
    id: "#RX-8302",
    subject: "API Auth token expiration bug",
    status: "Pending",
    lastActivity: "2 hours ago",
  },
  {
    id: "#RX-8315",
    subject: "Request for higher cluster quota",
    status: "Open",
    lastActivity: "Yesterday",
  },
];

export default function SystemOverviewPage() {
  return (
    <main className="min-h-screen bg-[#050507] bg-[radial-gradient(#20202a_1px,transparent_1px)] [background-size:18px_18px] p-6 text-white">
      <section className="mx-auto max-w-6xl">
        <header className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-5xl font-bold tracking-tight">
              System Overview
            </h1>
            <p className="mt-2 text-sm text-zinc-400">
              Welcome back. You have 3 active tickets requiring attention.
            </p>
          </div>

          <button className="flex items-center gap-2 rounded-xl bg-violet-500 px-7 py-4 text-lg font-semibold text-white shadow-lg shadow-violet-950/40">
            <CirclePlus size={20} />
            Raise New Ticket
          </button>
        </header>

        <div className="grid grid-cols-3 gap-6">
          {stats.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </div>

        <section className="mt-6 rounded-xl border border-white/10 bg-[#121216] shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 px-7 py-6">
            <h2 className="text-2xl font-bold text-zinc-200">
              My Active Tickets
            </h2>
            <button className="text-sm font-semibold text-violet-300">
              View All Archive
            </button>
          </div>

          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10 text-left text-xs text-zinc-500">
                <th className="px-7 py-4 font-bold">Ticket ID</th>
                <th className="px-7 py-4 font-bold">Subject</th>
                <th className="px-7 py-4 font-bold">Status</th>
                <th className="px-7 py-4 font-bold">Last Activity</th>
              </tr>
            </thead>

            <tbody>
              {tickets.map((ticket) => (
                <tr key={ticket.id} className="border-b border-white/5">
                  <td className="px-7 py-5 text-sm font-bold text-violet-300">
                    {ticket.id}
                  </td>
                  <td className="px-7 py-5 font-semibold text-zinc-300">
                    {ticket.subject}
                  </td>
                  <td className="px-7 py-5">
                    <StatusBadge status={ticket.status} />
                  </td>
                  <td className="px-7 py-5 text-sm font-semibold text-zinc-500">
                    {ticket.lastActivity}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </section>
    </main>
  );
}

function StatCard({
  label,
  value,
  note,
  meta,
  icon: Icon,
}: {
  label: string;
  value: string;
  note: string;
  meta: string;
  icon: React.ElementType;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#121216] p-7 shadow-2xl">
      <div className="mb-8 flex items-center justify-between">
        <div className="grid h-11 w-11 place-items-center rounded-lg bg-violet-400/10 text-violet-300">
          <Icon size={22} />
        </div>
        <span className="text-xs font-bold text-zinc-500">{meta}</span>
      </div>

      <p className="text-sm font-bold text-zinc-500">{label}</p>
      <h3 className="mt-1 text-5xl font-bold tracking-tight">{value}</h3>
      <p className="mt-6 text-sm font-semibold text-yellow-400/80">{note}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    "In Progress": "bg-violet-400/15 text-violet-300",
    Pending: "bg-yellow-400/15 text-yellow-300",
    Open: "bg-zinc-400/15 text-zinc-300",
  };

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-bold ${
        styles[status] ?? "bg-zinc-400/15 text-zinc-300"
      }`}
    >
      {status}
    </span>
  );
}