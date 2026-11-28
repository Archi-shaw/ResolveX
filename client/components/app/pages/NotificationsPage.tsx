"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/hooks";
import { timeAgo } from "@/lib/format";
import { ticketPath } from "@/lib/roles";
import type { Notification, Paginated } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Btn, EmptyState, ErrorState, PageHeader, Pagination, SkeletonRows } from "@/components/app/ui";

type Page = Paginated<Notification> & { unread_count: number };

export function NotificationsPage({ base }: { base: string }) {
  const toast = useToast();
  const [unread, setUnread] = useState(false);
  const [page, setPage] = useState(1);
  const { data, error, reload } = useApi<Page>("/api/v1/notifications/", { page, unread: unread || undefined });

  const notify = () => window.dispatchEvent(new Event("rx:notifications"));

  const markAll = async () => {
    try {
      await api("/api/v1/notifications/read-all/", { method: "POST" });
      toast.success("All notifications marked as read");
      notify();
      void reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const markOne = async (n: Notification) => {
    if (n.is_read) return;
    try {
      await api(`/api/v1/notifications/${n.id}/read/`, { method: "POST" });
      notify();
      void reload();
    } catch {
      /* non-blocking */
    }
  };

  return (
    <div>
      <PageHeader
        title="Notifications"
        description={data ? `${data.unread_count} unread` : "Updates about tickets and your organisation."}
        actions={
          <>
            <div className="flex rounded-md border border-zinc-800 p-0.5 text-xs" role="tablist">
              {[false, true].map((v) => (
                <button key={String(v)} role="tab" aria-selected={unread === v} onClick={() => { setUnread(v); setPage(1); }}
                  className={cn("rounded px-3 py-1.5", unread === v ? "bg-zinc-800 text-zinc-100" : "text-zinc-400")}>
                  {v ? "Unread" : "All"}
                </button>
              ))}
            </div>
            <Btn variant="outline" onClick={markAll} disabled={!data?.unread_count}>
              <CheckCheck className="h-4 w-4" /> Mark all read
            </Btn>
          </>
        }
      />
      <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40">
        {error ? (
          <ErrorState error={error} onRetry={reload} />
        ) : !data ? (
          <SkeletonRows className="p-3" rows={6} />
        ) : data.items.length === 0 ? (
          <EmptyState icon={Bell} title={unread ? "No unread notifications" : "No notifications yet"} description="You'll be notified about assignments, replies and status changes." />
        ) : (
          <>
            <ul className="divide-y divide-zinc-800/70">
              {data.items.map((n) => {
                const body = (
                  <div className="flex gap-3 px-4 py-3.5">
                    <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.is_read ? "bg-transparent" : "bg-violet-400")} aria-hidden />
                    <div className="min-w-0 flex-1">
                      <p className={cn("text-sm", n.is_read ? "text-zinc-400" : "font-medium text-zinc-100")}>{n.title}</p>
                      {n.message && <p className="mt-0.5 truncate text-xs text-zinc-500">{n.message}</p>}
                      <p className="mt-1 text-[11px] text-zinc-500">
                        {n.actor ? `${n.actor.name} · ` : ""}{timeAgo(n.created_at)}
                      </p>
                    </div>
                    {!n.is_read && <span className="sr-only">Unread</span>}
                  </div>
                );
                return (
                  <li key={n.id} className="hover:bg-zinc-800/30">
                    {n.ticket_id ? (
                      <Link href={ticketPath(base, n.ticket_id)} onClick={() => markOne(n)}>{body}</Link>
                    ) : (
                      <button className="w-full text-left" onClick={() => markOne(n)}>{body}</button>
                    )}
                  </li>
                );
              })}
            </ul>
            <Pagination page={data.page} totalPages={data.total_pages} count={data.count} onPage={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
