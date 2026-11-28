import { Dashboard } from "@/components/app/pages/Dashboard";

export default function Page() {
  return <Dashboard base="/admin" ticketsHref="/admin/tickets" />;
}
