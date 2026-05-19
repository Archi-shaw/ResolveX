"use client";

import Link from "next/link";

export default function Footer() {
  return (
    <footer id="about" className="border-t border-white/10 bg-[#0B090F] py-14">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 md:grid-cols-5">
        <div className="md:col-span-2">
          <h3 className="mb-4 font-semibold">ResolveX Pro</h3>
          <p className="max-w-sm text-sm leading-6 text-zinc-500">
            The next generation of enterprise workflow management and ticket resolution.
          </p>
        </div>

        {[
          ["Product", ["Features", "Automations", "Security", "API Docs"]],
          ["Company", ["About Us", "Careers", "Blog", "Press Kit"]],
          ["Legal", ["Privacy Policy", "Terms of Service", "Security", "Status"]],
        ].map(([title, links]) => (
          <div key={title as string}>
            <h4 className="mb-4 text-sm font-semibold">{title}</h4>
            <div className="space-y-3">
              {(links as string[]).map((link) => (
                <Link
                  key={link}
                  href="#"
                  className="block text-sm text-zinc-500 transition hover:text-white"
                >
                  {link}
                </Link>
              ))}
            </div>
          </div>
        ))}

        <div className="border-t border-white/10 pt-6 text-sm text-zinc-500 md:col-span-5">
          © {new Date().getFullYear()} ResolveX Pro. All rights reserved.
        </div>
      </div>
    </footer>
  );
}