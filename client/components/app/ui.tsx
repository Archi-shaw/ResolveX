"use client";

import { forwardRef } from "react";
import { AlertTriangle, ChevronLeft, ChevronRight, Inbox, Loader2, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { initials } from "@/lib/format";
import type { InvitationStatus, Role, TicketPriority, TicketStatus } from "@/lib/types";
import { ROLE_LABEL } from "@/lib/roles";

/* ------------------------------------------------------------------ Layout */

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-50">{title}</h1>
        {description && <p className="mt-1 text-sm text-zinc-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({
  title,
  description,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: React.ReactNode;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("rounded-xl border border-zinc-800/80 bg-zinc-900/40", className)}>
      {(title || actions) && (
        <header className="flex items-center justify-between gap-3 border-b border-zinc-800/80 px-4 py-3">
          <div className="min-w-0">
            {title && <h2 className="text-sm font-medium text-zinc-100">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-zinc-500">{description}</p>}
          </div>
          {actions}
        </header>
      )}
      <div className={cn("p-4", bodyClassName)}>{children}</div>
    </section>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  icon?: React.ComponentType<{ className?: string }>;
  tone?: "default" | "violet" | "amber" | "emerald" | "sky" | "red";
}) {
  const tones = {
    default: "text-zinc-400 bg-zinc-800/60",
    violet: "text-violet-300 bg-violet-500/10",
    amber: "text-amber-300 bg-amber-500/10",
    emerald: "text-emerald-300 bg-emerald-500/10",
    sky: "text-sky-300 bg-sky-500/10",
    red: "text-red-300 bg-red-500/10",
  };
  return (
    <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-zinc-400">{label}</p>
        {Icon && (
          <span className={cn("flex h-7 w-7 items-center justify-center rounded-md", tones[tone])}>
            <Icon className="h-3.5 w-3.5" />
          </span>
        )}
      </div>
      <p className="mt-2 text-2xl font-semibold tabular-nums tracking-tight text-zinc-50">{value}</p>
      {hint && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ States */

export function EmptyState({
  title,
  description,
  action,
  icon: Icon = Inbox,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 text-zinc-500">
        <Icon className="h-4 w-4" />
      </span>
      <p className="text-sm font-medium text-zinc-200">{title}</p>
      {description && <p className="mt-1 max-w-sm text-xs leading-5 text-zinc-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: Error | null; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center justify-center px-6 py-10 text-center">
      <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-red-500/20 bg-red-500/10 text-red-300">
        <AlertTriangle className="h-4 w-4" />
      </span>
      <p className="text-sm font-medium text-zinc-200">Couldn&apos;t load this data</p>
      <p className="mt-1 max-w-sm text-xs text-zinc-500">{error?.message || "Unexpected error"}</p>
      {onRetry && (
        <Btn variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          <RefreshCw className="h-3.5 w-3.5" /> Retry
        </Btn>
      )}
    </div>
  );
}

export function SkeletonRows({ rows = 5, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn("space-y-2", className)} aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-10 animate-pulse rounded-md bg-zinc-800/50" />
      ))}
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn("h-4 w-4 animate-spin", className)} />;
}

/* ------------------------------------------------------------------ Badges */

const STATUS_STYLE: Record<TicketStatus, string> = {
  OPEN: "bg-sky-500/10 text-sky-300 ring-sky-500/20",
  ASSIGNED: "bg-violet-500/10 text-violet-300 ring-violet-500/20",
  IN_PROGRESS: "bg-amber-500/10 text-amber-300 ring-amber-500/20",
  RESOLVED: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/20",
  CLOSED: "bg-zinc-500/10 text-zinc-400 ring-zinc-500/20",
};

export const STATUS_LABEL: Record<TicketStatus, string> = {
  OPEN: "Open",
  ASSIGNED: "Assigned",
  IN_PROGRESS: "In progress",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

const PRIORITY_STYLE: Record<TicketPriority, string> = {
  LOW: "text-zinc-400",
  MEDIUM: "text-sky-300",
  HIGH: "text-amber-300",
  URGENT: "text-red-300",
};

const PRIORITY_DOT: Record<TicketPriority, string> = {
  LOW: "bg-zinc-500",
  MEDIUM: "bg-sky-400",
  HIGH: "bg-amber-400",
  URGENT: "bg-red-400",
};

export function Badge({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium ring-1 ring-inset", className)}>
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: TicketStatus }) {
  return <Badge className={STATUS_STYLE[status]}>{STATUS_LABEL[status] ?? status}</Badge>;
}

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", PRIORITY_STYLE[priority])}>
      <span className={cn("h-1.5 w-1.5 rounded-full", PRIORITY_DOT[priority])} aria-hidden />
      {priority.charAt(0) + priority.slice(1).toLowerCase()}
    </span>
  );
}

export function RoleBadge({ role }: { role: Role }) {
  const style: Record<Role, string> = {
    ADMIN: "bg-violet-500/10 text-violet-300 ring-violet-500/20",
    MANAGER: "bg-sky-500/10 text-sky-300 ring-sky-500/20",
    AGENT: "bg-amber-500/10 text-amber-300 ring-amber-500/20",
    USER: "bg-zinc-500/10 text-zinc-300 ring-zinc-500/20",
  };
  return <Badge className={style[role]}>{ROLE_LABEL[role] ?? role}</Badge>;
}

export function InvitationBadge({ status }: { status: InvitationStatus }) {
  const style: Record<InvitationStatus, string> = {
    PENDING: "bg-amber-500/10 text-amber-300 ring-amber-500/20",
    ACCEPTED: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/20",
    EXPIRED: "bg-zinc-500/10 text-zinc-400 ring-zinc-500/20",
    REVOKED: "bg-red-500/10 text-red-300 ring-red-500/20",
  };
  return <Badge className={style[status]}>{status.charAt(0) + status.slice(1).toLowerCase()}</Badge>;
}

export function Avatar({ name, className }: { name?: string | null; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-[10px] font-semibold text-zinc-300 ring-1 ring-zinc-700",
        className
      )}
    >
      {initials(name)}
    </span>
  );
}

/* ------------------------------------------------------------------ Controls */

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline" | "ghost" | "danger" | "subtle";
  size?: "sm" | "md";
  loading?: boolean;
};

export const Btn = forwardRef<HTMLButtonElement, BtnProps>(function Btn(
  { variant = "primary", size = "md", loading, className, children, disabled, ...props },
  ref
) {
  const variants = {
    primary: "bg-violet-300 text-zinc-950 hover:bg-violet-200",
    outline: "border border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800",
    ghost: "text-zinc-300 hover:bg-zinc-800/70 hover:text-zinc-100",
    subtle: "bg-zinc-800 text-zinc-100 hover:bg-zinc-700",
    danger: "border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20",
  };
  const sizes = { sm: "h-8 px-2.5 text-xs gap-1.5", md: "h-9 px-3.5 text-sm gap-2" };
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/60 disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {loading && <Spinner className="h-3.5 w-3.5" />}
      {children}
    </button>
  );
});

const fieldBase =
  "w-full rounded-md border border-zinc-800 bg-zinc-950/60 px-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition focus:border-violet-400/50 focus:ring-2 focus:ring-violet-400/20 disabled:opacity-60";

export const TextInput = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function TextInput(
  { className, ...props },
  ref
) {
  return <input ref={ref} className={cn(fieldBase, "h-9", className)} {...props} />;
});

export const TextArea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function TextArea({ className, ...props }, ref) {
    return <textarea ref={ref} className={cn(fieldBase, "min-h-24 py-2 leading-6", className)} {...props} />;
  }
);

export const Select = forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(function Select(
  { className, children, ...props },
  ref
) {
  return (
    <select ref={ref} className={cn(fieldBase, "h-9 pr-8", className)} {...props}>
      {children}
    </select>
  );
});

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string | null;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-xs font-medium text-zinc-300">
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-xs text-red-300" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-zinc-500">{hint}</p>
      )}
    </div>
  );
}

export function FormError({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <div role="alert" className="rounded-md border border-red-500/25 bg-red-500/10 px-3 py-2 text-sm text-red-200">
      {message}
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  count,
  onPage,
}: {
  page: number;
  totalPages: number;
  count: number;
  onPage: (page: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 border-t border-zinc-800/80 px-4 py-3 text-xs text-zinc-400">
      <span>
        {count} result{count === 1 ? "" : "s"}
      </span>
      <div className="flex items-center gap-2">
        <span className="tabular-nums">
          Page {page} of {totalPages}
        </span>
        <Btn variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page">
          <ChevronLeft className="h-3.5 w-3.5" />
        </Btn>
        <Btn variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onPage(page + 1)} aria-label="Next page">
          <ChevronRight className="h-3.5 w-3.5" />
        </Btn>
      </div>
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  wide?: boolean;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div
        className={cn(
          "relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-xl border border-zinc-800 bg-zinc-950 shadow-2xl sm:rounded-xl",
          wide ? "sm:max-w-2xl" : "sm:max-w-lg"
        )}
        onKeyDown={(e) => e.key === "Escape" && onClose()}
      >
        <div className="border-b border-zinc-800 px-5 py-4">
          <h2 className="text-base font-semibold text-zinc-50">{title}</h2>
          {description && <p className="mt-1 text-sm text-zinc-400">{description}</p>}
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-zinc-800 px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}
