"use client";

import {
  Bell,
  CreditCard,
  Download,
  Globe,
  ImageIcon,
  KeyRound,
  Lock,
  Palette,
  Settings2,
} from "lucide-react";

export default function AdminSettingsPage() {
  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-white">
            Settings
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Manage workspace configuration and organization preferences.
          </p>
        </div>
      </div>

     {/* Tabs */}
<div className="flex flex-wrap gap-6 border-b border-slate-800 pb-3 text-sm">
  <Tab active label="Organization Settings" />
</div>

      {/* Main Grid */}
      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        {/* Left Side */}
        <div className="space-y-6">
          {/* Organization Details */}
          <section className="rounded-2xl border border-slate-800 bg-[#0b0b10] p-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white">
                  Organization Details
                </h2>

                <p className="mt-2 text-sm text-slate-400">
                  Manage your workspace brand and core identity.
                </p>
              </div>

              <button className="rounded-xl bg-violet-300 px-5 py-2 text-sm font-semibold text-black hover:bg-violet-200">
                Save Changes
              </button>
            </div>

            {/* Form */}
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Workspace Name
                </label>

                <input
                  defaultValue="Acme Corp"
                  className="h-12 w-full rounded-xl border border-slate-800 bg-[#111116] px-4 text-sm text-slate-300 outline-none focus:border-violet-400/40"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Company URL
                </label>

                <div className="flex gap-2">
                  <input
                    defaultValue="rez.pro/"
                    className="h-12 w-[110px] rounded-xl border border-slate-800 bg-[#111116] px-4 text-sm text-slate-300 outline-none"
                  />

                  <input
                    defaultValue="acme-hq"
                    className="h-12 flex-1 rounded-xl border border-slate-800 bg-[#111116] px-4 text-sm text-slate-300 outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Logo Upload */}
            <div className="mt-8">
              <label className="mb-3 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Organization Logo
              </label>

              <div className="flex items-center gap-4 rounded-2xl border border-slate-800 bg-[#111116] p-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-slate-700 bg-[#0b0b10]">
                  <ImageIcon className="h-6 w-6 text-slate-500" />
                </div>

                <div className="flex-1">
                  <button className="rounded-lg border border-slate-700 bg-white/[0.03] px-4 py-2 text-sm text-slate-300 hover:bg-white/5">
                    Upload New Image
                  </button>

                  <p className="mt-2 text-xs text-slate-500">
                    Min 400x400px. PNG or SVG preferred.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

/* Components */

function Tab({
  label,
  active,
}: {
  label: string;
  active?: boolean;
}) {
  return (
    <button
      className={`text-sm font-medium transition ${
        active
          ? "border-b-2 border-violet-300 pb-3 text-violet-300"
          : "text-slate-500 hover:text-white"
      }`}
    >
      {label}
    </button>
  );
}

function Feature({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 text-sm text-slate-300">
      <div className="h-2 w-2 rounded-full bg-violet-300" />
      {label}
    </div>
  );
}

function InvoiceItem({
  invoice,
  date,
}: {
  invoice: string;
  date: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#111116] p-4">
      <div>
        <p className="font-semibold text-white">
          Invoice {invoice}
        </p>

        <p className="mt-1 text-sm text-slate-500">{date}</p>
      </div>

      <button className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white">
        <Download className="h-4 w-4" />
      </button>
    </div>
  );
}