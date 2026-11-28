"use client";

import { useRouter } from "next/navigation";
import { useToast } from "@/components/providers/ToastProvider";
import { PageHeader, Panel } from "@/components/app/ui";
import { TicketForm } from "@/components/app/tickets/TicketForm";
import { ticketPath } from "@/lib/roles";

export function RaiseTicketPage({ base }: { base: string }) {
  const router = useRouter();
  const toast = useToast();
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Raise a ticket" description="Tell us what's wrong. You'll be notified as the team works on it." />
      <Panel>
        <TicketForm
          submitLabel="Submit ticket"
          onSaved={(t) => {
            toast.success(`Ticket #${t.id} submitted`);
            router.push(ticketPath(base, t.id));
          }}
        />
      </Panel>
    </div>
  );
}
