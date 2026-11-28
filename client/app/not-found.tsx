import Link from "next/link";
import { AuthCard } from "@/components/auth/AuthCard";

export default function NotFound() {
  return (
    <AuthCard title="Page not found" description="The page you're looking for doesn't exist or you don't have access to it.">
      <Link href="/" className="text-sm font-medium text-violet-300 hover:text-violet-200">Back to ResolveX</Link>
    </AuthCard>
  );
}
