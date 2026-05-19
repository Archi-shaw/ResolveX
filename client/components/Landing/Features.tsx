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
    title: "Workflow Engine",
    desc: "Design complex, multi-stage automation flows with visual builders, support queues, and SLA-based branching.",
    large: true,
  },
  {
    icon: Lock,
    title: "RBAC",
    desc: "Granular permission controls at the organization, team, and individual level. Zero trust by design.",
  },
  {
    icon: RefreshCcw,
    title: "Real-time",
    desc: "Experience live status updates, delivery alerts, and notifications instantly.",
  },
  {
    icon: Building2,
    title: "Multi-tenant",
    desc: "Isolate data and environments for each client with scalable architecture.",
  },
  {
    icon: Bot,
    title: "AI Automation",
    desc: "Self-healing workflows and intelligent ticket routing powered by AI.",
  },
];

export default function Features() {
  return (
    <section id="features" className="bg-[#0B090F] py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-14 text-center">
          <h2 className="text-3xl font-semibold md:text-4xl">
            Engineered for Scale
          </h2>
          <p className="mt-4 text-sm text-zinc-400">
            Precision tools for high-velocity engineering and support teams.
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