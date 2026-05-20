"use client";

import { Edit3, Mail, MapPin, Share2, ShieldCheck, X } from "lucide-react";
import { useState } from "react";

type Profile = {
  name: string;
  email: string;
  location: string;
  tier: string;
  role: string;
  image: string;
};

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);

  const [profile, setProfile] = useState<Profile>({
    name: "Jordan Davis",
    email: "jordan.davis@resolve-x.pro",
    location: "San Francisco, CA",
    tier: "Enterprise Tier",
    role: "ADMIN",
    image: "/profile.jpg",
  });

  const [form, setForm] = useState(profile);

  function openEditModal() {
    setForm(profile);
    setIsEditing(true);
  }

  function saveProfile() {
    setProfile(form);
    setIsEditing(false);
  }

  return (
    <main className="min-h-screen bg-[#050506] p-8 text-white">
      <section className="mx-auto max-w-6xl rounded-xl border border-white/10 bg-[#111116] p-8">
        <div className="flex items-center gap-8">
          <div className="relative">
            <img
              src={profile.image}
              alt={profile.name}
              className="h-40 w-40 rounded-xl border border-violet-400/30 object-cover"
            />

            <span className="absolute -bottom-2 right-2 rounded-full bg-violet-200 px-3 py-1 text-[10px] font-bold text-violet-900">
              {profile.role}
            </span>
          </div>

          <div className="flex-1">
            <h1 className="text-5xl font-bold tracking-tight">
              {profile.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-slate-400">
              <span className="flex items-center gap-1">
                <Mail className="h-4 w-4" />
                {profile.email}
              </span>

              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {profile.location}
              </span>
            </div>

            <p className="mt-4 flex items-center gap-2 text-sm text-slate-300">
              <ShieldCheck className="h-4 w-4" />
              {profile.tier}
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={openEditModal}
              className="flex items-center gap-2 rounded-lg bg-white/10 px-5 py-3 text-sm font-semibold text-slate-200 hover:bg-white/15"
            >
              <Edit3 className="h-4 w-4" />
              Edit Profile
            </button>

            <button className="rounded-lg bg-violet-600 p-3 text-white hover:bg-violet-500">
              <Share2 className="h-5 w-5" />
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-7 grid max-w-6xl gap-6 md:grid-cols-4">
        <StatCard title="Tickets Resolved" value="1,284" sub="+12% this month" />
        <StatCard title="Avg. Rating" value="4.92/5" sub="★★★★★" yellow />
        <StatCard title="Active Projects" value="24" progress />
        <StatCard title="Team Contributions" value="856" sub="JD  MK  AL  +12" />
      </section>

      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#111116] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Edit Profile</h2>

              <button
                onClick={() => setIsEditing(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <Input
                label="Name"
                value={form.name}
                onChange={(value) => setForm({ ...form, name: value })}
              />

              <Input
                label="Email"
                value={form.email}
                onChange={(value) => setForm({ ...form, email: value })}
              />

              <Input
                label="Location"
                value={form.location}
                onChange={(value) => setForm({ ...form, location: value })}
              />

              <Input
                label="Tier"
                value={form.tier}
                onChange={(value) => setForm({ ...form, tier: value })}
              />

              <Input
                label="Role"
                value={form.role}
                onChange={(value) => setForm({ ...form, role: value })}
              />
            </div>

            <button
              onClick={saveProfile}
              className="mt-6 w-full rounded-xl bg-violet-600 py-3 text-sm font-bold text-white hover:bg-violet-500"
            >
              Save Changes
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

function StatCard({
  title,
  value,
  sub,
  yellow,
  progress,
}: {
  title: string;
  value: string;
  sub?: string;
  yellow?: boolean;
  progress?: boolean;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#111116] p-6">
      <p className="text-sm text-slate-400">{title}</p>

      <h3 className={`mt-3 text-4xl font-bold ${yellow ? "text-yellow-300" : "text-violet-300"}`}>
        {value}
      </h3>

      {sub && (
        <p className={`mt-4 text-sm ${yellow ? "text-yellow-300" : "text-emerald-400"}`}>
          {sub}
        </p>
      )}

      {progress && (
        <div className="mt-8 h-2 rounded-full bg-white/10">
          <div className="h-full w-[74%] rounded-full bg-violet-300" />
        </div>
      )}
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-400">
        {label}
      </span>

      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-12 w-full rounded-xl border border-white/10 bg-black/30 px-4 text-sm text-white outline-none focus:border-violet-400"
      />
    </label>
  );
}