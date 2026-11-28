import { TicketList } from "@/components/app/tickets/TicketList";

export default function Page() {
  return <TicketList base="/manager" title="Tickets" description="Triage, assign and track your team's work." showAssigneeFilter />;
}
