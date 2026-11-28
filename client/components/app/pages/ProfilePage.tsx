"use client";

import { useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { api, errorMessage } from "@/lib/api";
import { formatDate, timeAgo } from "@/lib/format";
import type { Me } from "@/lib/types";
import { Avatar, Btn, Field, FormError, PageHeader, Panel, RoleBadge, TextInput } from "@/components/app/ui";

export function ProfilePage() {
  const { me, setSession } = useAuth();
  const toast = useToast();
  const [first, setFirst] = useState(me?.user.first_name ?? "");
  const [last, setLast] = useState(me?.user.last_name ?? "");
  const [saving, setSaving] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);

  if (!me) return null;

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    if (!first.trim()) return setProfileError("First name is required");
    setSaving(true);
    try {
      const data = await api<Me>("/api/v1/users/me/", { method: "PATCH", body: { first_name: first.trim(), last_name: last.trim() } });
      setSession(data);
      toast.success("Profile updated");
    } catch (err) {
      setProfileError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(null);
    if (next.length < 8) return setPwError("New password must be at least 8 characters");
    if (next !== confirm) return setPwError("Passwords do not match");
    setPwSaving(true);
    try {
      await api("/api/v1/auth/change-password/", { method: "POST", body: { current_password: current, new_password: next } });
      setCurrent("");
      setNext("");
      setConfirm("");
      toast.success("Password changed");
    } catch (err) {
      setPwError(errorMessage(err));
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Profile & security" description="Your personal details and sign-in settings." />

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Account" className="lg:col-span-1">
          <div className="flex items-center gap-3">
            <Avatar name={me.user.name} className="h-12 w-12 text-sm" />
            <div className="min-w-0">
              <p className="truncate font-medium text-zinc-100">{me.user.name}</p>
              <p className="truncate text-xs text-zinc-500">{me.user.email}</p>
            </div>
          </div>
          <dl className="mt-5 space-y-2.5 text-sm">
            <div className="flex justify-between"><dt className="text-zinc-500">Organisation</dt><dd className="text-zinc-200">{me.organisation.name}</dd></div>
            <div className="flex justify-between"><dt className="text-zinc-500">Role</dt><dd><RoleBadge role={me.role} /></dd></div>
            <div className="flex justify-between"><dt className="text-zinc-500">Member since</dt><dd className="text-zinc-200">{formatDate(me.user.date_joined)}</dd></div>
            <div className="flex justify-between"><dt className="text-zinc-500">Last sign-in</dt><dd className="text-zinc-200">{timeAgo(me.user.last_login)}</dd></div>
          </dl>
          {me.memberships.length > 1 && (
            <div className="mt-5 border-t border-zinc-800 pt-4">
              <p className="mb-2 text-xs font-medium text-zinc-400">Your organisations</p>
              <ul className="space-y-1.5 text-sm">
                {me.memberships.map((m) => (
                  <li key={m.org_slug} className="flex items-center justify-between">
                    <span className="text-zinc-300">{m.org_name}</span>
                    <RoleBadge role={m.role} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Panel>

        <div className="space-y-6 lg:col-span-2">
          <Panel title="Personal details">
            <form onSubmit={saveProfile} className="space-y-4" noValidate>
              <FormError message={profileError} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="First name" htmlFor="first-name"><TextInput id="first-name" value={first} onChange={(e) => setFirst(e.target.value)} autoComplete="given-name" /></Field>
                <Field label="Last name" htmlFor="last-name"><TextInput id="last-name" value={last} onChange={(e) => setLast(e.target.value)} autoComplete="family-name" /></Field>
              </div>
              <Field label="Email" htmlFor="email" hint="Your sign-in email cannot be changed here."><TextInput id="email" value={me.user.email} disabled /></Field>
              <div className="flex justify-end"><Btn type="submit" loading={saving}>Save</Btn></div>
            </form>
          </Panel>

          <Panel title="Change password" description="Use at least 8 characters. Common or all-numeric passwords are rejected.">
            <form onSubmit={changePassword} className="space-y-4" noValidate>
              <FormError message={pwError} />
              <Field label="Current password" htmlFor="current-password"><TextInput id="current-password" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" /></Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="New password" htmlFor="new-password"><TextInput id="new-password" type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" /></Field>
                <Field label="Confirm new password" htmlFor="confirm-password"><TextInput id="confirm-password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" /></Field>
              </div>
              <div className="flex justify-end"><Btn type="submit" loading={pwSaving} disabled={!current || !next}>Update password</Btn></div>
            </form>
          </Panel>
        </div>
      </div>
    </div>
  );
}
