"use client";

import { useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/hooks";
import { formatDate } from "@/lib/format";
import type { Organisation } from "@/lib/types";
import { Btn, ErrorState, Field, FormError, PageHeader, Panel, SkeletonRows, TextInput } from "@/components/app/ui";

export function OrgSettingsPage() {
  const { data, error, reload, setData } = useApi<Organisation>("/api/v1/organizations/current/");
  if (error) return <Panel><ErrorState error={error} onRetry={reload} /></Panel>;
  if (!data) return <SkeletonRows rows={6} />;
  return <OrgSettingsForm key={data.id} data={data} onSaved={setData} />;
}

function OrgSettingsForm({ data, onSaved }: { data: Organisation; onSaved: (org: Organisation) => void }) {
  const { refresh } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(data.name);
  const [teamSize, setTeamSize] = useState(data.team_size ? String(data.team_size) : "");
  const [publicSignup, setPublicSignup] = useState(data.allow_public_signup);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!name.trim()) return setFormError("Organisation name is required");
    setSaving(true);
    try {
      const updated = await api<Organisation>("/api/v1/organizations/current/", {
        method: "PATCH",
        body: { name: name.trim(), team_size: teamSize ? Number(teamSize) : null, allow_public_signup: publicSignup },
      });
      onSaved({ ...data, ...updated });
      await refresh();
      toast.success("Organisation settings saved");
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Organisation settings" description="Changes are recorded in the audit log." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="General" className="lg:col-span-2">
          <form onSubmit={save} className="space-y-4" noValidate>
            <FormError message={formError} />
            <Field label="Organisation name" htmlFor="org-name"><TextInput id="org-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={255} /></Field>
            <Field label="Workspace URL" htmlFor="org-slug" hint="Used by people joining your organisation. Cannot be changed.">
              <TextInput id="org-slug" value={data.slug} disabled />
            </Field>
            <Field label="Team size" htmlFor="team-size"><TextInput id="team-size" type="number" min={1} value={teamSize} onChange={(e) => setTeamSize(e.target.value)} /></Field>
            <label className="flex items-start gap-3 rounded-lg border border-zinc-800 p-3">
              <input type="checkbox" className="mt-1 accent-violet-400" checked={publicSignup} onChange={(e) => setPublicSignup(e.target.checked)} />
              <span>
                <span className="block text-sm text-zinc-100">Allow self-registration</span>
                <span className="block text-xs text-zinc-500">
                  Anyone with the workspace URL can sign up as a <b>User</b> to raise tickets. Staff roles are always invite-only.
                </span>
              </span>
            </label>
            <div className="flex justify-end"><Btn type="submit" loading={saving}>Save changes</Btn></div>
          </form>
        </Panel>
        <Panel title="Overview">
          <dl className="space-y-2.5 text-sm">
            <div className="flex justify-between"><dt className="text-zinc-500">Owner</dt><dd className="text-zinc-200">{data.owner?.name ?? "—"}</dd></div>
            <div className="flex justify-between"><dt className="text-zinc-500">Active members</dt><dd className="text-zinc-200">{data.member_count}</dd></div>
            <div className="flex justify-between"><dt className="text-zinc-500">Created</dt><dd className="text-zinc-200">{formatDate(data.created_at)}</dd></div>
          </dl>
        </Panel>
      </div>
    </div>
  );
}
