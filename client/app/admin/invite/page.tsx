"use client";

import { Send, UserPlus } from "lucide-react";
import { useMemo, useState } from "react";

type InviteStatus =
  | "Pending"
  | "Accepted"
  | "Expired";

type Invite = {
  recipient: string;
  id: string;
  role: string;
  status: InviteStatus;
  sentAt: string;
};

type ActiveTab =
  | "ALL"
  | "PENDING"
  | "EXPIRED";

const initialInvites: Invite[] = [
  {
    recipient: "j.carter@enterprise.com",
    id: "INV-8821",
    role: "User",
    status: "Pending",
    sentAt: "2 hours ago",
  },
  {
    recipient: "m.ross@digital.io",
    id: "INV-8819",
    role: "Admin",
    status: "Accepted",
    sentAt: "Yesterday",
  },
  {
    recipient: "sarah.l@vector-tech.net",
    id: "INV-8812",
    role: "Manager",
    status: "Expired",
    sentAt: "3 days ago",
  },
];

export default function AdminInvitationsPage() {
  const [invites, setInvites] =
    useState<Invite[]>(initialInvites);

  const [email, setEmail] = useState("");
const [role, setRole] = useState("User");
  const [activeTab, setActiveTab] =
    useState<ActiveTab>("ALL");

  // DYNAMIC COUNTS
  const pendingCount = useMemo(() => {
    return invites.filter(
      (invite) => invite.status === "Pending"
    ).length;
  }, [invites]);

  const expiredCount = useMemo(() => {
    return invites.filter(
      (invite) => invite.status === "Expired"
    ).length;
  }, [invites]);

  // DYNAMIC FILTER
  const filteredInvites = useMemo(() => {
    if (activeTab === "PENDING") {
      return invites.filter(
        (invite) => invite.status === "Pending"
      );
    }

    if (activeTab === "EXPIRED") {
      return invites.filter(
        (invite) => invite.status === "Expired"
      );
    }

    return invites;
  }, [activeTab, invites]);

  function sendInvitation() {
    if (!email.trim()) return;

    const newInvite: Invite = {
      recipient: email,
      id: `INV-${Math.floor(
        1000 + Math.random() * 9000
      )}`,
      role,
      status: "Pending",
      sentAt: "Just now",
    };

    setInvites((current) => [newInvite, ...current]);

    setEmail("");
    setRole("User");

    setActiveTab("PENDING");
  }

  return (
    <div className="w-full space-y-8">
      {/* HEADER */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-violet-300">
          Access Management
        </p>

        <h1 className="mt-2 text-5xl font-bold tracking-tight text-white">
          Invitations
        </h1>

        <p className="mt-4 max-w-xl text-sm leading-6 text-slate-400">
          Provision new access and manage existing
          invitation requests for your organization.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[340px_1fr]">
        {/* LEFT PANEL */}
        <section className="rounded-2xl border border-slate-800 bg-[#111116] p-6">
          <h2 className="mb-6 flex items-center gap-2 text-2xl font-bold text-white">
            <UserPlus className="h-5 w-5 text-violet-300" />
            Send Invite
          </h2>

          <form className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-400">
                Email Address
              </label>

              <input
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                type="email"
                placeholder="colleague@acmecorp.com"
                className="h-12 w-full rounded-xl border border-slate-800 bg-[#09090d] px-4 text-sm text-slate-300 outline-none placeholder:text-slate-600 focus:border-violet-400/40"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-400">
                Assign Role
              </label>

              <select
                value={role}
                onChange={(e) =>
                  setRole(e.target.value)
                }
                className="h-12 w-full rounded-xl border border-slate-800 bg-[#09090d] px-4 text-sm text-slate-300 outline-none focus:border-violet-400/40"
              >
                <option>User</option>
<option>Admin</option>
<option>Manager</option>
<option>Agent</option>
              </select>
            </div>

            <button
              type="button"
              onClick={sendInvitation}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-violet-600 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-500"
            >
              <Send className="h-4 w-4" />
              Send Invitation
            </button>
          </form>
        </section>

        {/* RIGHT PANEL */}
        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#111116]">
          {/* TABS */}
          <div className="border-b border-slate-800 bg-white/[0.03] px-6 py-5">
            <div className="flex items-center gap-5 text-sm">
              <button
                onClick={() => setActiveTab("ALL")}
                className={`pb-2 transition ${
                  activeTab === "ALL"
                    ? "border-b-2 border-violet-300 font-semibold text-violet-300"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                All Invites ({invites.length})
              </button>

              <button
                onClick={() =>
                  setActiveTab("PENDING")
                }
                className={`pb-2 transition ${
                  activeTab === "PENDING"
                    ? "border-b-2 border-violet-300 font-semibold text-violet-300"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Pending ({pendingCount})
              </button>

              <button
                onClick={() =>
                  setActiveTab("EXPIRED")
                }
                className={`pb-2 transition ${
                  activeTab === "EXPIRED"
                    ? "border-b-2 border-violet-300 font-semibold text-violet-300"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                Expired ({expiredCount})
              </button>
            </div>
          </div>

          {/* TABLE */}
          <table className="w-full text-left">
            <thead className="text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-6 py-4">
                  Recipient
                </th>
                <th className="px-6 py-4">
                  Role
                </th>
                <th className="px-6 py-4">
                  Status
                </th>
                <th className="px-6 py-4">
                  Sent At
                </th>
              </tr>
            </thead>

            <tbody>
              {filteredInvites.map((invite) => (
                <tr
                  key={invite.id}
                  className="border-t border-white/5 transition hover:bg-white/[0.02]"
                >
                  <td className="px-6 py-5">
                    <p className="font-semibold text-slate-200">
                      {invite.recipient}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      ID: {invite.id}
                    </p>
                  </td>

                  <td className="px-6 py-5 text-slate-300">
                    {invite.role}
                  </td>

                  <td className="px-6 py-5">
                    <StatusBadge
                      status={invite.status}
                    />
                  </td>

                  <td className="px-6 py-5 text-slate-400">
                    {invite.sentAt}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* FOOTER */}
          <div className="flex items-center justify-between border-t border-white/5 px-6 py-5">
            <p className="text-sm text-slate-400">
              Showing{" "}
              <span className="text-white">
                {filteredInvites.length}
              </span>{" "}
              invitations
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

function StatusBadge({
  status,
}: {
  status: InviteStatus;
}) {
  const styles: Record<
    InviteStatus,
    string
  > = {
    Pending:
      "bg-violet-500/10 text-violet-300 border-violet-400/20",

    Accepted:
      "bg-emerald-500/10 text-emerald-300 border-emerald-400/20",

    Expired:
      "bg-red-500/10 text-red-300 border-red-400/20",
  };

  return (
    <span
      className={`rounded-full border px-3 py-1 text-xs font-semibold ${styles[status]}`}
    >
      • {status}
    </span>
  );
}