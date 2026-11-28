import { TicketList } from "@/components/app/tickets/TicketList";

export default function Page() {
  return <TicketList base="/user" title="My tickets" description="Tickets you have raised." />;
}
