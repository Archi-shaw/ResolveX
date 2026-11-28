"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

type HeroProps = {
  onLoginClick: () => void;
  onSignupClick: () => void;
};

export default function Hero({
  onLoginClick,
  onSignupClick,
}: HeroProps) {
  return (
    <section className="relative overflow-hidden bg-[#0B090F] py-24">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_10%,rgba(124,58,237,0.16),transparent_35%),radial-gradient(circle_at_70%_20%,rgba(56,189,248,0.12),transparent_30%)]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="mb-6 inline-flex rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-xs font-medium text-violet-200">
            Multi-tenant · Role-based · Audited
          </div>

          <h1 className="max-w-xl text-4xl font-semibold leading-tight tracking-tight md:text-6xl">
            Ticket management your whole organisation can trust
          </h1>

          <p className="mt-6 max-w-xl text-base leading-7 text-zinc-400">
            Raise, assign and resolve tickets with a guarded workflow, strict tenant isolation, internal notes,
            notifications, audit logs and live analytics.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <button
              onClick={onLoginClick}
              className="rounded-lg bg-violet-300 px-5 py-3 text-sm font-medium text-black transition hover:bg-violet-200"
            >
              Sign in
            </button>

            <button onClick={onSignupClick} className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-white transition hover:bg-white/10">
              Create an organisation <ArrowRight size={16} />
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7 }}
          className="relative"
        >
          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 shadow-2xl shadow-violet-950/30">
            <div className="mb-3 flex items-center justify-between px-2">
              <div className="flex gap-1.5">
                <span className="h-2 w-2 rounded-full bg-red-400" />
                <span className="h-2 w-2 rounded-full bg-yellow-400" />
                <span className="h-2 w-2 rounded-full bg-green-400" />
              </div>
              <span className="text-xs text-zinc-500">resolvex</span>
            </div>

            <Image
              src="/assets/hero-dashboard.png"
              alt="Illustration of the ResolveX dashboard"
              width={700}
              height={500}
              className="rounded-2xl border border-white/10 object-cover"
              priority
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}