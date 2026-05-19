"use client";

import Link from "next/link";
import Image from "next/image";

type NavbarProps = {
  onLoginClick: () => void;
  onSignupClick: () => void;
};

export default function Navbar({
  onLoginClick,
  onSignupClick,
}: NavbarProps) {
  return (
<nav className="sticky top-0 z-50  bg-[#0B090F] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/assets/logo.png"
            alt="ResolveX Pro"
            width={700}
            height={240}
            className="h-20 w-24 object-contain"
          />
        </Link>

<div className="hidden items-center gap-8 text-sm text-violet-200/70 md:flex">
          {[
            ["Features", "#features"],
            ["Pricing", "#pricing"],
            ["Docs", "#docs"],
            ["About", "#about"],
          ].map(([label, href]) => (
            <Link key={label} href={href} className="transition duration-300 hover:text-violet-100">
              {label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onLoginClick}
            className="text-sm text-violet-200/70 transition duration-300 hover:text-violet-100"
          >
            Login
          </button>

          <button
            onClick={onSignupClick}
            className="rounded-lg bg-violet-300 px-4 py-2 text-sm font-medium text-black transition hover:bg-violet-200"
          >
            Sign Up
          </button>
        </div>
      </div>
    </nav>
  );
}