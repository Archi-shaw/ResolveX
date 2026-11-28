import Link from "next/link";

export function AuthCard({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-950 px-4 py-12">
      <div className="w-full max-w-sm">
        <Link href="/" className="mb-6 flex items-center justify-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/logo.png" alt="" className="h-8 w-8 rounded-md" />
          <span className="text-sm font-semibold text-zinc-100">ResolveX</span>
        </Link>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-7 shadow-xl">
          <h1 className="text-lg font-semibold text-zinc-50">{title}</h1>
          {description && <p className="mt-1.5 text-sm leading-6 text-zinc-400">{description}</p>}
          {children && <div className="mt-5">{children}</div>}
        </div>
      </div>
    </main>
  );
}
