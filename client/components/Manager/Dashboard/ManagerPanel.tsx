"use client";

import {
  AlertTriangle,
  Users,
  FolderKanban,
  Gauge,
} from "lucide-react";


const stats = [
  {
    title: "Unassigned Tickets",
    value: "14",
    subtitle: "+3 from last hour",
    status: "Critical",
    danger: true,
    icon: AlertTriangle,
  },
  {
    title: "Team Workload",
    value: "82%",
    subtitle: "18 / 22 Active",
    status: "Real-time",
    progress: 82,
    icon: Users,
  },
  {
    title: "In Progress",
    value: "47",
    subtitle: "Normal Load",
    status: "",
    icon: FolderKanban,
  },
  {
    title: "Resolution Rate",
    value: "94%",
    subtitle: "+ 4% today",
    status: "Avg. 14m",
    icon: Gauge,
  },
];

const chartData = [
  { day: "MON", value: 42 },
  { day: "TUE", value: 31 },
  { day: "WED", value: 64 },
  { day: "THU", value: 55 },
  { day: "FRI", value: 72 },
  { day: "SAT", value: 28 },
  { day: "SUN", value: 39 },
];

const activities = [
  {
    title: "New Critical Ticket",
    desc: "System failure reported in Zone-4 cluster. Immediate attention required.",
    badge: "High Priority",
    time: "2 mins ago",
    variant: "purple",
  },
  {
    title: "Ticket Re-assigned",
    desc: "#RX-4092 moved from Elena R. to Marcus C. (Load Balancing)",
    time: "14 mins ago",
    variant: "default",
  },
  {
    title: "SLA Warning",
    desc: "Ticket #RX-3882 approaching 24-hour resolution window.",
    badge: "Warning",
    time: "45 mins ago",
    variant: "yellow",
  },
];


export default function ManagerDashboardPage() {
  return (
    <main className="min-h-screen bg-[#050507] text-white">
      <section className="p-6">
        {/* Header */}
        <div className="mb-6 flex items-start justify-between">
          <div>
            <p className="text-sm uppercase tracking-widest text-violet-300">
              Operational Overview
            </p>

            <h1 className="mt-2 text-5xl font-bold leading-none">
              Manager Dashboard
            </h1>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          {stats.map((stat) => (
            <ManagerStatCard
              key={stat.title}
              title={stat.title}
              value={stat.value}
              subtitle={stat.subtitle}
              status={stat.status}
              danger={stat.danger}
              progress={stat.progress}
              icon={stat.icon}
            />
          ))}
        </div>

        {/* Main Content */}
        <div className="mt-5 grid grid-cols-[2fr_1fr] gap-5">
          {/* Chart */}
          <section className="rounded-3xl border border-white/10 bg-[#0b0b10] p-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-4xl font-bold">
                  Productivity Metrics
                </h2>

                <p className="mt-2 text-sm text-zinc-500">
                  Team output vs Service Level Agreement (SLA)
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-1">
                <button className="rounded-lg bg-white/10 px-4 py-2 text-sm">
                  Daily
                </button>

                <button className="px-4 py-2 text-sm text-zinc-500">
                  Weekly
                </button>
              </div>
            </div>

            {/* Dynamic Chart */}
            <div className="mt-20 flex h-[280px] items-end justify-between px-5">
              {chartData.map((item) => (
                <div
                  key={item.day}
                  className="flex flex-col items-center gap-4"
                >
                  <div
                    style={{
                      height: `${item.value * 2}px`,
                    }}
                    className="w-10 rounded-t-xl bg-violet-400/60 transition-all duration-300"
                  />

                  <div className="text-center">
                    <p className="text-lg font-semibold">
                      {item.value}
                    </p>

                    <span className="text-xs text-zinc-600">
                      {item.day}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Activity Feed */}
          <section className="rounded-3xl border border-white/10 bg-[#0b0b10] p-6">
            <h2 className="text-4xl font-bold">
              Recent Activity
            </h2>

            <div className="mt-10 space-y-10">
              {activities.map((activity, index) => (
                <ActivityItem
                  key={index}
                  title={activity.title}
                  desc={activity.desc}
                  badge={activity.badge}
                  time={activity.time}
                  variant={activity.variant}
                />
              ))}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}

/* ---------------------------------------------
 STAT CARD
--------------------------------------------- */

type ManagerStatCardProps = {
  title: string;
  value: string;
  subtitle: string;
  status: string;
  icon: any;
  danger?: boolean;
  progress?: number;
};

function ManagerStatCard({
  icon: Icon,
  title,
  value,
  subtitle,
  status,
  danger,
  progress,
}: ManagerStatCardProps) {
  return (
    <div
      className={`rounded-2xl border bg-[#0b0b10] p-5 ${
        danger ? "border-red-400/20" : "border-white/10"
      }`}
    >
      <div className="mb-5 flex items-center justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/[0.04]">
          <Icon
            className={`h-5 w-5 ${
              danger ? "text-red-300" : "text-violet-300"
            }`}
          />
        </div>

        <span
          className={`text-sm ${
            danger ? "text-red-300" : "text-zinc-400"
          }`}
        >
          {status}
        </span>
      </div>

      <p className="text-lg text-zinc-500">{title}</p>

      <div className="mt-2 flex items-end gap-3">
        <h2 className="text-5xl font-bold">{value}</h2>

        <span className="mb-2 text-sm text-zinc-400">
          {subtitle}
        </span>
      </div>

      {progress && (
        <div className="mt-5 h-2 rounded-full bg-white/10">
          <div
            style={{
              width: `${progress}%`,
            }}
            className="h-full rounded-full bg-violet-400"
          />
        </div>
      )}
    </div>
  );
}

/* ---------------------------------------------
 ACTIVITY ITEM
--------------------------------------------- */

type ActivityItemProps = {
  title: string;
  desc: string;
  badge?: string;
  time: string;
  variant?: "purple" | "yellow" | "default";
};

function ActivityItem({
  title,
  desc,
  badge,
  time,
  variant = "default",
}: ActivityItemProps) {
  return (
    <div className="relative pl-8">
      <div
        className={`absolute left-0 top-2 h-3 w-3 rounded-full ${
          variant === "yellow"
            ? "bg-yellow-300"
            : "bg-violet-300"
        }`}
      />

      <div className="absolute left-[5px] top-5 h-full w-[1px] bg-white/10" />

      <h3 className="text-xl font-semibold">{title}</h3>

      <p className="mt-3 text-sm leading-6 text-zinc-500">
        {desc}
      </p>

      <div className="mt-4 flex items-center gap-3">
        {badge && (
          <span
            className={`rounded-full px-3 py-1 text-xs ${
              variant === "yellow"
                ? "bg-yellow-500/10 text-yellow-300"
                : "bg-red-500/10 text-red-300"
            }`}
          >
            {badge}
          </span>
        )}

        <span className="text-xs text-zinc-600">{time}</span>
      </div>
    </div>
  );
}