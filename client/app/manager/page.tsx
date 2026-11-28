import { Dashboard } from "@/components/app/pages/Dashboard";

export default function Page() {
  return <Dashboard base="/manager" ticketsHref="/manager/tickets" />;
}
