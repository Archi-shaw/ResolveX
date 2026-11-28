import { TicketList } from "@/components/app/tickets/TicketList";

export default function Page() {
  return <TicketList base="/admin" title="Tickets" description="Every ticket in your organisation." showAssigneeFilter />;
}
