"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { X } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import { homeFor } from "@/lib/roles";
import type { AuthResponse } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";
import { Btn, Field, FormError, TextInput } from "@/components/app/ui";

type SigninModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onOpenSignup: () => void;
};

const GOOGLE_ENABLED = !!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

export default function SigninModal({ isOpen, onClose, onOpenSignup }: SigninModalProps) {
  const router = useRouter();
  const { setSession } = useAuth();
  const [mode, setMode] = useState<"signin" | "forgot">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const finish = (data: AuthResponse) => {
    setSession(data.me);
    onClose();
    router.push(homeFor(data.me.role));
  };

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) return setError("Email and password are required");
    setLoading(true);
    try {
      finish(await api<AuthResponse>("/api/v1/auth/login/", { method: "POST", body: { email: email.trim(), password }, retry: false }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const forgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim()) return setError("Enter the email you sign in with");
    setLoading(true);
    try {
      const res = await api<{ message: string }>("/api/v1/auth/forgot-password/", { method: "POST", body: { email: email.trim() }, retry: false });
      setNotice(res.message);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const google = async (credential: CredentialResponse) => {
    if (!credential.credential) return setError("Google sign-in failed. Please try again.");
    setLoading(true);
    try {
      finish(await api<AuthResponse>("/api/v1/auth/google/", { method: "POST", body: { credential: credential.credential }, retry: false }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" role="dialog" aria-modal="true" aria-labelledby="signin-title">
          <motion.div className="absolute inset-0 bg-black/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="relative w-full max-w-sm rounded-xl border border-zinc-800 bg-zinc-950 p-7 shadow-2xl"
          >
            <button onClick={onClose} className="absolute right-3 top-3 rounded p-1 text-zinc-500 hover:text-zinc-200" aria-label="Close">
              <X className="h-4 w-4" />
            </button>
            <h2 id="signin-title" className="text-lg font-semibold text-zinc-50">
              {mode === "signin" ? "Sign in to ResolveX" : "Reset your password"}
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              {mode === "signin" ? "Use the email your organisation invited." : "We'll email you a link to choose a new password."}
            </p>

            <div className="mt-5 space-y-3">
              <FormError message={error} />
              {notice && <div className="rounded-md border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">{notice}</div>}
            </div>

            {mode === "signin" ? (
              <form onSubmit={login} className="mt-3 space-y-4" noValidate>
                <Field label="Email" htmlFor="signin-email">
                  <TextInput id="signin-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" autoFocus />
                </Field>
                <Field label="Password" htmlFor="signin-password">
                  <TextInput id="signin-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
                </Field>
                <div className="flex justify-end">
                  <button type="button" className="text-xs text-violet-300 hover:text-violet-200" onClick={() => { setMode("forgot"); setError(null); }}>
                    Forgot password?
                  </button>
                </div>
                <Btn type="submit" loading={loading} className="w-full">Continue</Btn>
                {GOOGLE_ENABLED && (
                  <>
                    <div className="flex items-center gap-3 text-xs text-zinc-500"><div className="h-px flex-1 bg-zinc-800" /> or <div className="h-px flex-1 bg-zinc-800" /></div>
                    <div className="flex justify-center">
                      <GoogleLogin onSuccess={google} onError={() => setError("Google sign-in failed. Please try again.")} theme="filled_black" size="large" width="300" />
                    </div>
                  </>
                )}
              </form>
            ) : (
              <form onSubmit={forgot} className="mt-3 space-y-4" noValidate>
                <Field label="Email" htmlFor="forgot-email">
                  <TextInput id="forgot-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
                </Field>
                <Btn type="submit" loading={loading} className="w-full">Send reset link</Btn>
                <button type="button" className="w-full text-center text-xs text-zinc-400 hover:text-zinc-200" onClick={() => { setMode("signin"); setNotice(null); setError(null); }}>
                  Back to sign in
                </button>
              </form>
            )}

            <p className="mt-6 text-center text-sm text-zinc-400">
              New to ResolveX?{" "}
              <button onClick={() => { onClose(); onOpenSignup(); }} className="font-medium text-violet-300 hover:text-violet-200">
                Create an account
              </button>
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
