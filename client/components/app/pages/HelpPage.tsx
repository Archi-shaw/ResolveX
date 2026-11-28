import { BookOpen, KeyRound, ShieldCheck, Ticket, Users, Workflow } from "lucide-react";
import type { Role } from "@/lib/types";
import { PageHeader, Panel } from "@/components/app/ui";

const ROLE_GUIDE: Record<Role, string[]> = {
  ADMIN: [
    "Invite managers, agents and users from Invitations. Links expire after 7 days and can be resent or revoked.",
    "Change roles or deactivate members from Users. The last active admin cannot be removed.",
    "Review every sign-in, role change, invitation and ticket change in Audit logs.",
    "Control self-registration from Organisation settings.",
  ],
  MANAGER: [
    "Triage new tickets: open Tickets, filter by Unassigned and assign them to an agent.",
    "Reassign work at any point before it is resolved; the previous assignee is notified.",
    "Close tickets once the agent has resolved them.",
    "Invite agents and users, and follow team performance in Analytics.",
  ],
  AGENT: [
    "My tasks lists tickets assigned to you. Open one and click Start work when you pick it up.",
    "Use internal notes for context the requester should not see; normal replies are visible to them.",
    "Mark the ticket resolved when done. A manager closes it after confirming.",
  ],
  USER: [
    "Raise a ticket with a clear title, steps to reproduce and a priority.",
    "Follow progress in My tickets; you are notified when it is assigned, updated or resolved.",
    "You can edit your ticket while it is still open, reply at any time and attach files up to 10 MB.",
  ],
};

const LIFECYCLE = [
  ["Open", "Raised and waiting for triage."],
  ["Assigned", "A manager or admin picked an owner."],
  ["In progress", "The assigned agent started work."],
  ["Resolved", "The agent (or a manager) marked it fixed."],
  ["Closed", "A manager or admin confirmed and closed it. Closed tickets are read-only."],
];

export function HelpPage({ role }: { role: Role }) {
  return (
    <div className="space-y-6">
      <PageHeader title="Help" description="How ResolveX works for your role." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={<span className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-violet-300" /> Getting started</span>}>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-zinc-300">
            {ROLE_GUIDE[role].map((line) => <li key={line}>{line}</li>)}
          </ul>
        </Panel>
        <Panel title={<span className="flex items-center gap-2"><Workflow className="h-4 w-4 text-violet-300" /> Ticket lifecycle</span>}>
          <ol className="space-y-2 text-sm">
            {LIFECYCLE.map(([name, text], i) => (
              <li key={name} className="flex gap-3">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-[11px] text-zinc-300">{i + 1}</span>
                <span><span className="font-medium text-zinc-100">{name}</span> <span className="text-zinc-400">— {text}</span></span>
              </li>
            ))}
          </ol>
        </Panel>
        <Panel title={<span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-violet-300" /> Security</span>}>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-6 text-zinc-300">
            <li>Every organisation&apos;s data is isolated on the server. Members only see what their role allows.</li>
            <li>Sessions use short-lived tokens in secure HttpOnly cookies and refresh automatically.</li>
            <li>Attachments are downloaded through authenticated links, never public URLs.</li>
          </ul>
        </Panel>
        <Panel title={<span className="flex items-center gap-2"><KeyRound className="h-4 w-4 text-violet-300" /> Account</span>}>
          <ul className="space-y-2 text-sm text-zinc-300">
            <li className="flex gap-2"><Users className="mt-0.5 h-4 w-4 text-zinc-500" /> Members of several organisations can switch from the organisation menu in the sidebar.</li>
            <li className="flex gap-2"><Ticket className="mt-0.5 h-4 w-4 text-zinc-500" /> Forgot your password? Use “Forgot password” on the sign-in screen.</li>
          </ul>
        </Panel>
      </div>
    </div>
  );
}
