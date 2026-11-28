import { TicketList } from "@/components/app/tickets/TicketList";

export default function Page() {
  return <TicketList base="/agent" title="My tasks" description="Tickets assigned to you." scope={{ assigned_to: "me" }} />;
}
