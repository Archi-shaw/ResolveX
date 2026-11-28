"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { api, errorMessage } from "@/lib/api";
import { homeFor } from "@/lib/roles";
import type { AuthResponse } from "@/lib/types";
import { useAuth } from "@/components/providers/AuthProvider";
import { Btn, Field, FormError, TextInput } from "@/components/app/ui";
import { cn } from "@/lib/utils";

type SignupModalProps = { isOpen: boolean; onClose: () => void };

const slugify = (value: string) =>
  value.toLowerCase().trim().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 50);

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export default function SignupModal({ isOpen, onClose }: SignupModalProps) {
  const router = useRouter();
  const { setSession } = useAuth();
  const [mode, setMode] = useState<"create-org" | "join-org">("create-org");
  const [orgName, setOrgName] = useState("");
  const [orgSlug, setOrgSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [teamSize, setTeamSize] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [orgEmail, setOrgEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (mode === "create-org" && !orgName.trim()) e.orgName = "Organisation name is required";
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(orgSlug)) e.orgSlug = "Lowercase letters, numbers and hyphens only";
    if (!fullName.trim()) e.fullName = "Your name is required";
    if (!EMAIL.test(email.trim())) e.email = "Enter a valid email";
    if (mode === "create-org" && orgEmail && !EMAIL.test(orgEmail.trim())) e.orgEmail = "Enter a valid email";
    if (password.length < 8) e.password = "At least 8 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      const data =
        mode === "create-org"
          ? await api<AuthResponse>("/api/v1/auth/create-org/", {
              method: "POST",
              retry: false,
              body: {
                org_name: orgName.trim(),
                org_slug: orgSlug,
                org_email: orgEmail.trim() || email.trim(),
                team_size: teamSize ? Number(teamSize) : null,
                full_name: fullName.trim(),
                personal_email: email.trim(),
                password,
              },
            })
          : await api<AuthResponse>("/api/v1/auth/register-user/", {
              method: "POST",
              retry: false,
              body: { full_name: fullName.trim(), email: email.trim(), password, org_slug: orgSlug },
            });
      setSession(data.me);
      onClose();
      router.push(homeFor(data.me.role));
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4" role="dialog" aria-modal="true" aria-labelledby="signup-title">
          <motion.div className="absolute inset-0 bg-black/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-xl border border-zinc-800 bg-zinc-950 p-7 shadow-2xl"
          >
            <button onClick={onClose} className="absolute right-3 top-3 rounded p-1 text-zinc-500 hover:text-zinc-200" aria-label="Close">
              <X className="h-4 w-4" />
            </button>
            <h2 id="signup-title" className="text-lg font-semibold text-zinc-50">Create your account</h2>

            <div className="mt-4 grid grid-cols-2 gap-1 rounded-lg border border-zinc-800 p-1 text-sm" role="tablist">
              {(["create-org", "join-org"] as const).map((m) => (
                <button
                  key={m}
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => { setMode(m); setErrors({}); setFormError(null); }}
                  className={cn("rounded-md py-1.5", mode === m ? "bg-zinc-800 text-zinc-50" : "text-zinc-400 hover:text-zinc-200")}
                >
                  {m === "create-org" ? "New organisation" : "Join as requester"}
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-zinc-500">
              {mode === "create-org"
                ? "You'll be the admin of a new, isolated workspace."
                : "Raise tickets with an organisation that allows self-registration. Staff accounts are invite-only."}
            </p>

            <form onSubmit={submit} className="mt-4 space-y-3.5" noValidate>
              <FormError message={formError} />
              {mode === "create-org" && (
                <>
                  <Field label="Organisation name" htmlFor="org-name" error={errors.orgName}>
                    <TextInput id="org-name" value={orgName} onChange={(e) => { setOrgName(e.target.value); if (!slugEdited) setOrgSlug(slugify(e.target.value)); }} autoFocus />
                  </Field>
                  <div className="grid grid-cols-[1fr_7rem] gap-3">
                    <Field label="Work email (optional)" htmlFor="org-email" error={errors.orgEmail}>
                      <TextInput id="org-email" type="email" value={orgEmail} onChange={(e) => setOrgEmail(e.target.value)} placeholder="support@company.com" />
                    </Field>
                    <Field label="Team size" htmlFor="team-size">
                      <TextInput id="team-size" type="number" min={1} value={teamSize} onChange={(e) => setTeamSize(e.target.value)} />
                    </Field>
                  </div>
                </>
              )}
              <Field label="Workspace URL" htmlFor="org-slug" error={errors.orgSlug} hint={mode === "create-org" ? "Shared with people who join your organisation." : "Ask the organisation for its workspace URL."}>
                <TextInput id="org-slug" value={orgSlug} onChange={(e) => { setOrgSlug(slugify(e.target.value)); setSlugEdited(true); }} placeholder="acme-support" />
              </Field>
              <Field label="Full name" htmlFor="full-name" error={errors.fullName}>
                <TextInput id="full-name" autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </Field>
              <Field label="Email" htmlFor="signup-email" error={errors.email}>
                <TextInput id="signup-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </Field>
              <Field label="Password" htmlFor="signup-password" error={errors.password} hint="At least 8 characters; avoid common or numeric-only passwords.">
                <TextInput id="signup-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              </Field>
              <Btn type="submit" loading={loading} className="w-full">
                {mode === "create-org" ? "Create organisation" : "Create account"}
              </Btn>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
