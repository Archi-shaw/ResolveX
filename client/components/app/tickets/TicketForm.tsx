"use client";

import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import type { Ticket, TicketDetail, TicketPriority } from "@/lib/types";
import { Btn, Field, FormError, Select, TextArea, TextInput } from "@/components/app/ui";

export const PRIORITIES: TicketPriority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];

type Props = {
  ticket?: TicketDetail;
  allowDueDate?: boolean;
  onSaved: (ticket: Ticket) => void;
  onCancel?: () => void;
  submitLabel?: string;
};

function toLocalInput(value: string | null | undefined) {
  if (!value) return "";
  const d = new Date(value);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
}

export function TicketForm({ ticket, allowDueDate, onSaved, onCancel, submitLabel }: Props) {
  const [title, setTitle] = useState(ticket?.title ?? "");
  const [description, setDescription] = useState(ticket?.description ?? "");
  const [priority, setPriority] = useState<TicketPriority>(ticket?.priority ?? "MEDIUM");
  const [due, setDue] = useState(toLocalInput(ticket?.due_date));
  const [errors, setErrors] = useState<{ title?: string; description?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const validate = () => {
    const e: typeof errors = {};
    if (!title.trim()) e.title = "Give the ticket a short title";
    else if (title.length > 255) e.title = "Keep the title under 255 characters";
    if (!description.trim()) e.description = "Describe the problem so the team can help";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (!validate()) return;
    setSaving(true);
    const body: Record<string, unknown> = { title: title.trim(), description: description.trim(), priority };
    if (allowDueDate) body.due_date = due ? new Date(due).toISOString() : null;
    try {
      if (ticket) {
        const updated = await api<TicketDetail>(`/api/v1/tickets/${ticket.id}/`, { method: "PATCH", body });
        onSaved(updated);
      } else {
        const res = await api<{ ticket: Ticket }>("/api/v1/tickets/", { method: "POST", body });
        onSaved(res.ticket);
      }
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <FormError message={formError} />
      <Field label="Title" htmlFor="ticket-title" error={errors.title}>
        <TextInput
          id="ticket-title"
          value={title}
          maxLength={255}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Unable to export invoices"
          aria-invalid={!!errors.title}
          autoFocus
        />
      </Field>
      <Field label="Description" htmlFor="ticket-description" error={errors.description} hint="Steps to reproduce, expected vs actual behaviour, links.">
        <TextArea
          id="ticket-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={6}
          aria-invalid={!!errors.description}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Priority" htmlFor="ticket-priority">
          <Select id="ticket-priority" value={priority} onChange={(e) => setPriority(e.target.value as TicketPriority)}>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p.charAt(0) + p.slice(1).toLowerCase()}
              </option>
            ))}
          </Select>
        </Field>
        {allowDueDate && (
          <Field label="Due date" htmlFor="ticket-due" hint="Optional">
            <TextInput id="ticket-due" type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} />
          </Field>
        )}
      </div>
      <div className="flex justify-end gap-2 pt-1">
        {onCancel && (
          <Btn type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Btn>
        )}
        <Btn type="submit" loading={saving}>
          {submitLabel ?? (ticket ? "Save changes" : "Create ticket")}
        </Btn>
      </div>
    </form>
  );
}
