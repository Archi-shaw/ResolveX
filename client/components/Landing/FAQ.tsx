"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";

const faqs = [
  {
    q: "How does multi-tenancy work?",
    a: "Each organisation's tickets, members, invitations, notifications, audit logs and analytics are scoped on the server. A member of one organisation cannot read another's data by changing IDs or parameters.",
  },
  {
    q: "Who can see internal notes?",
    a: "Agents, managers and admins. Requesters with the User role only see public replies.",
  },
  {
    q: "How do people join my organisation?",
    a: "Admins (and managers, for agent and user roles) send email invitations. You can also let requesters self-register with your workspace URL, or turn that off.",
  },
  {
    q: "Can I belong to more than one organisation?",
    a: "Yes. Accept an invitation with your existing account and switch organisations from the sidebar.",
  },
];

export default function FAQ() {
  const [open, setOpen] = useState(1);

  return (
    <section id="faq" className="bg-[#0B090F] py-24">
      <div className="mx-auto max-w-3xl px-6">
        <h2 className="mb-10 text-center text-3xl font-semibold">
          Frequently Asked Questions
        </h2>

        <div className="space-y-3">
          {faqs.map((faq, index) => (
            <div
              key={faq.q}
              className="rounded-xl border border-white/10 bg-white/[0.035]"
            >
              <button
                onClick={() => setOpen(open === index ? -1 : index)}
                className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-medium"
              >
                {faq.q}
                {open === index ? <X size={16} /> : <Plus size={16} />}
              </button>

              {open === index && (
                <p className="px-5 pb-5 text-sm leading-6 text-zinc-400">
                  {faq.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}