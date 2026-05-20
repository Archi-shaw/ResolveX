import {
  ArrowRight,
  Bell,
  BookOpen,
  Bot,
  Code2,
  CreditCard,
  Database,
  ExternalLink,
  FileText,
  GitBranch,
  HelpCircle,
  KeyRound,
  Lock,
  MessageCircle,
  Search,
  Sparkles,
  Workflow,
} from "lucide-react";

const categories = [
  {
    title: "Getting Started",
    icon: Sparkles,
    text: "Master the basics of ResolveX Pro in under 10 minutes with our guided setup articles.",
  },
  {
    title: "Security",
    icon: Lock,
    text: "Enterprise-grade protection. Configure SAML, SSO, and encryption protocols for your team.",
  },
  {
    title: "Workflows",
    icon: Workflow,
    text: "Automate complex engineering tasks with our visual workflow builder and logic gates.",
  },
  {
    title: "API Reference",
    icon: Code2,
    text: "Full technical documentation for REST and GraphQL APIs. Integrate with anything.",
  },
  {
    title: "Billing",
    icon: CreditCard,
    text: "Manage subscriptions, invoices, and pro-seat licensing for enterprise departments.",
  },
  {
    title: "Platform Updates",
    icon: Bot,
    text: "Stay updated with our bi-weekly changelog, new features, and deprecated endpoints.",
  },
];

const articles = [
  "Setting up Cross-Region Redundancy",
  "Custom Webhook Integration Guide",
  "Optimizing SQL Query Performance",
  "SAML 2.0 Provider Migration",
];

const resources = ["Video Tutorials", "Developer Docs", "Community Forum"];

export default function HelpCenterPage() {
  return (
    <main className="min-h-screen bg-[#050507] text-white">
      <section className="mx-auto max-w-7xl px-6 py-14 text-center">
        <h1 className="text-5xl font-bold tracking-tight">
          How can we help you today?
        </h1>

        <div className="mx-auto mt-8 flex max-w-4xl items-center rounded-xl border border-white/10 bg-[#191922] px-5 shadow-2xl">
          <Search className="h-5 w-5 text-violet-300" />
          <input
            placeholder="Search for documentation, troubleshooting, or API endpoints..."
            className="h-16 flex-1 bg-transparent px-4 text-sm outline-none placeholder:text-slate-500"
          />
          <span className="rounded bg-white/10 px-2 py-1 text-xs text-slate-500">
            ⌘K
          </span>
        </div>

        <div className="mt-4 flex justify-center gap-4 text-xs text-slate-500">
          <span>Popular:</span>
          <span>SSO Configuration</span>
          <span>API Keys</span>
          <span>Billing Export</span>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6">
        <h2 className="text-2xl font-bold">Explore Categories</h2>
        <p className="mt-1 text-sm text-slate-500">
          Deep dives into every aspect of the ResolveX ecosystem.
        </p>

        <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <article
                key={category.title}
                className="rounded-xl border border-white/10 bg-[#111116] p-6 transition hover:border-violet-400/40 hover:bg-white/[0.06]"
              >
                <div className="mb-7 flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/20 text-violet-300">
                  <Icon className="h-5 w-5" />
                </div>

                <h3 className="text-lg font-bold">{category.title}</h3>

                <p className="mt-3 min-h-16 text-sm leading-6 text-slate-400">
                  {category.text}
                </p>

                <button className="mt-5 flex items-center gap-1 text-sm font-semibold text-violet-300">
                  View 24 Articles <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <section className="mx-auto mt-16 grid max-w-7xl gap-8 px-6 lg:grid-cols-[1fr_360px]">
        <div>
          <h2 className="flex items-center gap-3 text-2xl font-bold">
            Most Popular Articles
            <span className="rounded-full bg-yellow-500/15 px-2 py-1 text-xs font-bold text-yellow-300">
              HOT
            </span>
          </h2>

          <div className="mt-6 rounded-xl border border-white/10 bg-[#0d0d12]">
            {articles.map((article, index) => (
              <div
                key={article}
                className="flex items-center justify-between border-b border-white/5 px-6 py-5 last:border-b-0"
              >
                <div className="flex gap-5">
                  <span className="text-xs text-slate-500">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div>
                    <h3 className="font-semibold text-white">{article}</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Learn how to configure and optimize your workspace.
                    </p>
                  </div>
                </div>

                <span className="text-xs text-slate-600">8 min read</span>
              </div>
            ))}
          </div>

          <button className="mt-6 flex items-center gap-2 text-sm font-semibold text-slate-300">
            Browse all articles <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <aside className="space-y-5">
          <div className="rounded-xl border border-white/10 bg-[#111116] p-6">
            <h3 className="text-lg font-bold">Resources</h3>

            <div className="mt-5 space-y-3">
              {resources.map((resource) => (
                <button
                  key={resource}
                  className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-sm text-slate-300 hover:bg-white/5"
                >
                  <span className="flex items-center gap-3">
                    <BookOpen className="h-4 w-4 text-violet-300" />
                    {resource}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-violet-400/20 bg-[#1a1823] p-6">
            <h3 className="text-xl font-bold">Need expert help?</h3>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Our dedicated engineering support team is available 24/7 for
              Enterprise Tier customers.
            </p>

            <button className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-white text-sm font-bold text-black">
              <MessageCircle className="h-4 w-4" />
              Contact Support
            </button>

            <p className="mt-4 text-center text-xs text-slate-500">
              Average response time: 3 minutes
            </p>
          </div>
        </aside>
      </section>

      <footer className="mx-auto mt-24 flex max-w-7xl items-center justify-between border-t border-white/10 px-6 py-8 text-xs text-slate-500">
        <div>
          <p className="font-bold text-white">ResolveX Pro</p>
          <p>© 2024 ResolveX Systems Inc. All rights reserved.</p>
        </div>

        <div className="flex gap-6">
          <span>Status</span>
          <span>Privacy</span>
          <span>Terms</span>
          <span>Contact</span>
        </div>
      </footer>
    </main>
  );
}