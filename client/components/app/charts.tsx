"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";

export function BarList({
  data,
  colors,
  labels,
}: {
  data: { key: string; count: number }[];
  colors?: Record<string, string>;
  labels?: Record<string, string>;
}) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const total = data.reduce((s, d) => s + d.count, 0);
  return (
    <ul className="space-y-2.5">
      {data.map((d) => (
        <li key={d.key}>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="text-zinc-300">{labels?.[d.key] ?? d.key}</span>
            <span className="tabular-nums text-zinc-500">
              {d.count}
              {total > 0 && <span className="ml-1.5 text-zinc-600">{Math.round((d.count / total) * 100)}%</span>}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-zinc-800/70">
            <div
              className={cn("h-full rounded-full transition-[width] duration-500", colors?.[d.key] ?? "bg-violet-400")}
              style={{ width: `${(d.count / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Created vs resolved per day, rendered as a dependency-free SVG chart. */
export function TrendChart({ data, height = 180 }: { data: { date: string; created: number; resolved: number }[]; height?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const width = 640;
  const pad = { top: 12, right: 8, bottom: 22, left: 28 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const max = Math.max(1, ...data.map((d) => Math.max(d.created, d.resolved)));
  const step = data.length > 1 ? innerW / (data.length - 1) : innerW;

  const { created, resolved, area } = useMemo(() => {
    const pt = (i: number, v: number) => `${pad.left + i * step},${pad.top + innerH - (v / max) * innerH}`;
    const c = data.map((d, i) => pt(i, d.created)).join(" ");
    const r = data.map((d, i) => pt(i, d.resolved)).join(" ");
    const a = data.length
      ? `M${pad.left},${pad.top + innerH} L${c.replace(/ /g, " L")} L${pad.left + (data.length - 1) * step},${pad.top + innerH} Z`
      : "";
    return { created: c, resolved: r, area: a };
  }, [data, max, step, innerH, pad.left, pad.top]);

  const ticks = Array.from(new Set([0, Math.ceil(max / 2), max]));
  const labelEvery = Math.max(1, Math.ceil(data.length / 6));
  const h = hover !== null ? data[hover] : null;

  return (
    <div className="relative">
      <div className="mb-2 flex items-center gap-4 text-xs text-zinc-400">
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-violet-400" /> Created</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Resolved</span>
        {h && (
          <span className="ml-auto tabular-nums text-zinc-300">
            {new Date(h.date).toLocaleDateString("en", { month: "short", day: "numeric" })}: {h.created} created · {h.resolved} resolved
          </span>
        )}
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full" role="img" aria-label="Tickets created and resolved per day" onMouseLeave={() => setHover(null)}>
        {ticks.map((t) => {
          const y = pad.top + innerH - (t / max) * innerH;
          return (
            <g key={t}>
              <line x1={pad.left} x2={width - pad.right} y1={y} y2={y} stroke="rgb(63 63 70 / 0.5)" strokeDasharray="3 4" />
              <text x={pad.left - 6} y={y + 3} textAnchor="end" className="fill-zinc-500 text-[10px]">{t}</text>
            </g>
          );
        })}
        <path d={area} fill="rgb(167 139 250 / 0.08)" />
        <polyline points={created} fill="none" stroke="rgb(167 139 250)" strokeWidth={1.75} strokeLinejoin="round" />
        <polyline points={resolved} fill="none" stroke="rgb(52 211 153)" strokeWidth={1.75} strokeLinejoin="round" />
        {data.map((d, i) => (
          <g key={d.date}>
            {i % labelEvery === 0 && (
              <text x={pad.left + i * step} y={height - 6} textAnchor="middle" className="fill-zinc-500 text-[10px]">
                {new Date(d.date).toLocaleDateString("en", { month: "short", day: "numeric" })}
              </text>
            )}
            <rect
              x={pad.left + i * step - step / 2}
              y={pad.top}
              width={Math.max(step, 4)}
              height={innerH}
              fill="transparent"
              onMouseEnter={() => setHover(i)}
            />
          </g>
        ))}
        {hover !== null && (
          <line x1={pad.left + hover * step} x2={pad.left + hover * step} y1={pad.top} y2={pad.top + innerH} stroke="rgb(113 113 122 / 0.6)" />
        )}
      </svg>
    </div>
  );
}

export const STATUS_COLORS: Record<string, string> = {
  OPEN: "bg-sky-400",
  ASSIGNED: "bg-violet-400",
  IN_PROGRESS: "bg-amber-400",
  RESOLVED: "bg-emerald-400",
  CLOSED: "bg-zinc-500",
};

export const PRIORITY_COLORS: Record<string, string> = {
  LOW: "bg-zinc-500",
  MEDIUM: "bg-sky-400",
  HIGH: "bg-amber-400",
  URGENT: "bg-red-400",
};
