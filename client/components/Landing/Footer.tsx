"use client";

import Link from "next/link";

const API_DOCS = `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"}/api/v1/docs`;

const columns: [string, [string, string][]][] = [
  ["Product", [["Features", "#features"], ["How it works", "#docs"], ["FAQ", "#faq"]]],
  ["Developers", [["API reference", API_DOCS], ["Source code", "https://github.com/Archi-shaw/ResolveX"]]],
];

export default function Footer() {
  return (
    <footer id="about" className="border-t border-white/10 bg-[#0B090F] py-14">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <h3 className="mb-4 font-semibold">ResolveX Pro</h3>
          <p className="max-w-sm text-sm leading-6 text-zinc-500">
            Multi-tenant ticketing and workflow management for support and operations teams.
          </p>
        </div>

        {columns.map(([title, links]) => (
          <div key={title}>
            <h4 className="mb-4 text-sm font-semibold">{title}</h4>
            <div className="space-y-3">
              {links.map(([label, href]) => (
                <Link key={label} href={href} className="block text-sm text-zinc-500 transition hover:text-white">
                  {label}
                </Link>
              ))}
            </div>
          </div>
        ))}

        <div className="border-t border-white/10 pt-6 text-sm text-zinc-500 md:col-span-4">
          © {new Date().getFullYear()} ResolveX Pro. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
