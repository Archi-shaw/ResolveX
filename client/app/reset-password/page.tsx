"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { api, errorMessage } from "@/lib/api";
import { Btn, Field, FormError, Spinner, TextInput } from "@/components/app/ui";
import { AuthCard } from "@/components/auth/AuthCard";

function ResetPassword() {
  const params = useSearchParams();
  const uid = params.get("uid") ?? "";
  const token = params.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  if (!uid || !token) {
    return (
      <AuthCard title="Invalid reset link" description="Request a new link from the sign-in screen.">
        <Link href="/?signin=1" className="text-sm text-violet-300">Back to sign in</Link>
      </AuthCard>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) return setError("Password must be at least 8 characters");
    if (password !== confirm) return setError("Passwords do not match");
    setSaving(true);
    try {
      await api("/api/v1/auth/reset-password/", { method: "POST", retry: false, body: { uid, token, password } });
      setDone(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (done) {
    return (
      <AuthCard title="Password updated" description="You can now sign in with your new password.">
        <Link href="/?signin=1"><Btn className="w-full">Sign in</Btn></Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Choose a new password">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <FormError message={error} />
        <Field label="New password" htmlFor="new-password"><TextInput id="new-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus /></Field>
        <Field label="Confirm password" htmlFor="confirm-password"><TextInput id="confirm-password" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></Field>
        <Btn type="submit" loading={saving} className="w-full">Update password</Btn>
      </form>
    </AuthCard>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<AuthCard title="Loading…"><Spinner /></AuthCard>}>
      <ResetPassword />
    </Suspense>
  );
}
