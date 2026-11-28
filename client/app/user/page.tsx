import { Dashboard } from "@/components/app/pages/Dashboard";

export default function Page() {
  return <Dashboard base="/user" ticketsHref="/user/tickets" createHref="/user/raisetickets" />;
}
