"use client";

import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  ShieldAlert,
  Timer,
  CheckCircle2,
} from "lucide-react";

type Priority = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
type TaskStatus = "In Progress" | "Open" | "Awaiting Info" | "Completed";

export type Task = {
  id: string;
  subject: string;
  desc: string;
  priority: Priority;
  status: TaskStatus | string;
  due: string;
  link: string; 
};

const defaultTasks: Task[] = [
  {
    id: "#RX-8281",
    subject: "API Authentication Failure",
    desc: "User reporting 401 errors on production ...",
    priority: "CRITICAL",
    status: "In Progress",
    due: "Due in 14m",
    link: "/agent/tasks/1",
  },
  {
    id: "#RX-8304",
    subject: "Subscription Tier Mismatch",
    desc: "Customer billed for Enterprise but stuck ...",
    priority: "HIGH",
    status: "Open",
    due: "Due in 1.2h",
      link: "/agent/tasks/2",
  },
  {
    id: "#RX-8211",
    subject: "UI Glitch on Mobile Header",
    desc: "Logo overlaps with search icon on iOS ...",
    priority: "MEDIUM",
    status: "Awaiting Info",
    due: "Due in 4.5h",
        link: "/agent/tasks/1",
  },
  {
    id: "#RX-8200",
    subject: "Update Documentation: SDK v4",
    desc: "Internal task: Revise getting started guide...",
    priority: "LOW",
    status: "Open",
    due: "Due in 2d",
        link: "/agent/tasks/1",

  },
];

export default function AgentTasksPage({
  tasks = defaultTasks,
  totalTasks = tasks.length,
  pageSize = 4,
  onViewTask,
}: {
  tasks?: Task[];
  totalTasks?: number;
  pageSize?: number;
  onViewTask?: (task: Task) => void;
}) {
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const totalPages = Math.max(1, Math.ceil(tasks.length / pageSize));

  const visibleTasks = useMemo(() => {
    const start = (page - 1) * pageSize;
    return tasks.slice(start, start + pageSize);
  }, [tasks, page, pageSize]);

  const stats = useMemo(
    () => [
      {
        icon: <ShieldAlert className="h-5 w-5 text-red-300" />,
        label: "SLA Breaches Near",
        value: `${tasks.filter((task) => task.priority === "CRITICAL").length} Tickets`,
      },
      {
        icon: <Timer className="h-5 w-5 text-violet-300" />,
        label: "Average Resolution",
        value: "2.4h",
      },
      {
        icon: <CheckCircle2 className="h-5 w-5 text-yellow-300" />,
        label: "Completed Today",
        value: `${tasks.filter((task) => task.status === "Completed").length} Tickets`,
      },
    ],
    [tasks]
  );

  const allVisibleSelected =
    visibleTasks.length > 0 &&
    visibleTasks.every((task) => selectedIds.includes(task.id));

  function toggleTask(id: string) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((selectedId) => selectedId !== id)
        : [...current, id]
    );
  }

  function toggleVisibleTasks() {
    setSelectedIds((current) => {
      const visibleIds = visibleTasks.map((task) => task.id);

      if (allVisibleSelected) {
        return current.filter((id) => !visibleIds.includes(id));
      }

      return Array.from(new Set([...current, ...visibleIds]));
    });
  }

  return (
    <div className="w-full space-y-7">
      <div>
        <h1 className="text-4xl font-bold tracking-tight text-white">
          Assigned Tasks
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Manage and resolve tickets assigned to your queue.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((stat) => (
          <MiniStatCard key={stat.label} {...stat} />
        ))}
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0b0b10]">
        <table className="w-full text-left">
          <thead className="bg-white/[0.04] text-xs uppercase tracking-wide text-slate-500">
  <tr>
    <th className="px-6 py-5">Ticket ID</th>
    <th className="px-6 py-5">Subject</th>
    <th className="px-6 py-5">Priority</th>
    <th className="px-6 py-5">Status</th>
    <th className="px-6 py-5">SLA Deadline</th>
    <th className="px-6 py-5 text-right">Action</th>
  </tr>
</thead>

<tbody>
  {visibleTasks.map((task) => (
    <tr
      key={task.id}
      className="border-t border-white/5 transition hover:bg-white/[0.02]"
    >
      <td className="px-6 py-6 font-semibold text-violet-300">
        {task.id}
      </td>

      <td className="px-6 py-6">
        <p className="font-semibold text-slate-200">{task.subject}</p>
        <p className="mt-1 text-sm text-slate-500">{task.desc}</p>
      </td>

      <td className="px-6 py-6">
        <PriorityBadge priority={task.priority} />
      </td>

      <td className="px-6 py-6">
        <StatusBadge status={task.status} />
      </td>

      <td
        className={`px-6 py-6 text-sm font-medium ${
          task.priority === "CRITICAL"
            ? "text-red-300"
            : "text-slate-400"
        }`}
      >
        {task.due}
      </td>

      <td className="px-6 py-6 text-right">
        <td className="px-6 py-6 text-right">
  <a
    href={task.link}
    rel="noopener noreferrer"
    className="inline-flex items-center gap-2 rounded-lg border border-violet-400/20 bg-violet-500/10 px-3 py-2 text-sm font-medium text-violet-300 hover:bg-violet-500/20"
  >
    <Eye className="h-4 w-4" />
    View Problem
  </a>
</td>
      </td>
    </tr>
  ))}
</tbody>
        </table>

        <div className="flex items-center justify-between border-t border-white/5 px-6 py-5">
          <p className="text-sm text-slate-400">
            Showing <span className="text-white">{visibleTasks.length}</span> of{" "}
            <span className="text-white">{totalTasks}</span> tasks
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="rounded-lg p-2 text-slate-500 hover:bg-white/5 hover:text-white disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1).map(
              (pageNumber) => (
                <button
                  key={pageNumber}
                  onClick={() => setPage(pageNumber)}
                  className={`rounded-lg px-3 py-2 text-sm ${
                    pageNumber === page
                      ? "bg-violet-300 font-semibold text-black"
                      : "text-slate-400 hover:bg-white/5"
                  }`}
                >
                  {pageNumber}
                </button>
              )
            )}

            <button
              disabled={page === totalPages}
              onClick={() =>
                setPage((current) => Math.min(totalPages, current + 1))
              }
              className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function PriorityBadge({ priority }: { priority: Priority }) {
  const styles: Record<Priority, string> = {
    CRITICAL: "bg-red-500/10 text-red-300 border-red-400/20",
    HIGH: "bg-violet-500/10 text-violet-300 border-violet-400/20",
    MEDIUM: "bg-yellow-500/10 text-yellow-300 border-yellow-400/20",
    LOW: "bg-slate-500/10 text-slate-300 border-slate-400/20",
  };

  return (
    <span
      className={`rounded-full border px-3 py-1 text-xs font-semibold ${styles[priority]}`}
    >
      {priority}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  return (
    <div className="flex items-center gap-2 text-sm text-slate-300">
      <span className="h-2 w-2 rounded-full bg-violet-300" />
      {status}
    </div>
  );
}

function MiniStatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-[#0b0b10] p-6">
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/[0.04]">
          {icon}
        </div>

        <div>
          <p className="text-xs font-semibold text-slate-500">{label}</p>
          <h3 className="text-2xl font-bold text-white">{value}</h3>
        </div>
      </div>
    </div>
  );
}