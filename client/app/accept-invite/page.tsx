"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { api, ApiError, errorMessage } from "@/lib/api";
import { homeFor, ROLE_LABEL } from "@/lib/roles";
import type { AuthResponse, Role } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";
import { Btn, Field, FormError, Spinner, TextInput } from "@/components/app/ui";
import { formatDate } from "@/lib/format";
import { AuthCard } from "@/components/auth/AuthCard";

type Lookup = {
  organisation: string;
  email: string;
  role: Role;
  status: "PENDING" | "ACCEPTED" | "EXPIRED" | "REVOKED";
  expires_at: string;
  invited_by: string | null;
  account_exists: boolean;
};

function AcceptInvite() {
  const token = useSearchParams().get("token") ?? "";
  const router = useRouter();
  const { setSession } = useAuth();
  const [info, setInfo] = useState<Lookup | null>(null);
  const [loadError, setLoadError] = useState<string | null>(token ? null : "This invitation link is incomplete.");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) return;
    api<Lookup>("/api/v1/invitations/lookup/", { params: { token }, retry: false })
      .then(setInfo)
      .catch((err) => setLoadError(err instanceof ApiError && err.status === 404 ? "This invitation link is invalid or has been replaced by a newer one." : errorMessage(err)));
  }, [token]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!info) return;
    if (!info.account_exists) {
      if (!fullName.trim()) return setError("Your name is required");
      if (password.length < 8) return setError("Password must be at least 8 characters");
      if (password !== confirm) return setError("Passwords do not match");
    } else if (!password) {
      return setError("Enter your existing password");
    }
    setSaving(true);
    try {
      const data = await api<AuthResponse>("/api/v1/invitations/accept/", {
        method: "POST",
        retry: false,
        body: { token, password, full_name: fullName.trim() || undefined },
      });
      setSession(data.me);
      router.push(homeFor(data.me.role));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loadError) {
    return (
      <AuthCard title="Invitation unavailable" description={loadError}>
        <Link href="/" className="text-sm text-violet-300 hover:text-violet-200">Go to ResolveX</Link>
      </AuthCard>
    );
  }
  if (!info) {
    return (
      <AuthCard title="Checking invitation…">
        <Spinner />
      </AuthCard>
    );
  }
  if (info.status !== "PENDING") {
    return (
      <AuthCard
        title={`Invitation ${info.status.toLowerCase()}`}
        description={
          info.status === "ACCEPTED"
            ? "This invitation has already been used. Sign in to continue."
            : `Ask ${info.invited_by ?? "your administrator"} to send you a new invitation.`
        }
      >
        <Link href="/?signin=1" className="text-sm text-violet-300 hover:text-violet-200">Sign in</Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={`Join ${info.organisation}`}
      description={`${info.invited_by ?? "An administrator"} invited ${info.email} as ${ROLE_LABEL[info.role]}. Expires ${formatDate(info.expires_at)}.`}
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <FormError message={error} />
        <Field label="Email" htmlFor="invite-email"><TextInput id="invite-email" value={info.email} disabled /></Field>
        {info.account_exists ? (
          <Field label="Your ResolveX password" htmlFor="invite-password" hint="You already have an account. Confirm it's you to add this organisation.">
            <TextInput id="invite-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
          </Field>
        ) : (
          <>
            <Field label="Full name" htmlFor="invite-name"><TextInput id="invite-name" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} autoFocus /></Field>
            <Field label="Choose a password" htmlFor="invite-password"><TextInput id="invite-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
            <Field label="Confirm password" htmlFor="invite-confirm"><TextInput id="invite-confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></Field>
          </>
        )}
        <Btn type="submit" loading={saving} className="w-full">Accept invitation</Btn>
      </form>
    </AuthCard>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<AuthCard title="Loading…"><Spinner /></AuthCard>}>
      <AcceptInvite />
    </Suspense>
  );
}
