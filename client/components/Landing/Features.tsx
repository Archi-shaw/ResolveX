"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import {
  Workflow,
  Lock,
  RefreshCcw,
  Building2,
  Bot,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: Workflow,
    title: "Guarded ticket workflow",
    desc: "Every ticket follows Open → Assigned → In progress → Resolved → Closed. The server rejects invalid transitions and records who moved what, when.",
    large: true,
  },
  {
    icon: Lock,
    title: "Role-based access",
    desc: "Admin, Manager, Agent and User roles with a central permission matrix enforced by the API, not just the UI.",
  },
  {
    icon: RefreshCcw,
    title: "Notifications",
    desc: "In-app alerts for assignments, replies, status changes and resolutions, with unread counts.",
  },
  {
    icon: Building2,
    title: "Multi-tenant by design",
    desc: "Every query is scoped to the caller's organisation. Cross-tenant access returns 404, and it's covered by automated tests.",
  },
  {
    icon: Bot,
    title: "Audit & analytics",
    desc: "Append-only audit trail plus live metrics: volume trends, resolution time and agent performance.",
  },
];

export default function Features() {
  return (
    <section id="features" className="bg-[#0B090F] py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-14 text-center">
          <h2 className="text-3xl font-semibold md:text-4xl">
            Built for accountable support teams
          </h2>
          <p className="mt-4 text-sm text-zinc-400">
            Everything an organisation needs to take an issue from report to resolution.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                className={`relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.035] p-6 ${
                  feature.large ? "md:col-span-2 md:row-span-2" : ""
                }`}
              >
                <Icon className="mb-5 text-violet-300" size={24} />

                <h3 className="mb-2 text-lg font-semibold">
                  {feature.title}
                </h3>

                <p className="text-sm leading-6 text-zinc-400">
                  {feature.desc}
                </p>

                {feature.large && (
                  <Image
                    src="/assets/circuit-bg.png"
                    alt="Workflow engine visual"
                    width={800}
                    height={500}
                    className="mt-8 rounded-xl border border-white/10 object-cover"
                  />
                )}

                {!feature.large && index === 1 && (
                  <Zap className="absolute right-8 top-8 text-white/5" size={72} />
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}