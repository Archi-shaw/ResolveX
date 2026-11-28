import { Dashboard } from "@/components/app/pages/Dashboard";

export default function Page() {
  return <Dashboard base="/agent" ticketsHref="/agent/tasks" />;
}
