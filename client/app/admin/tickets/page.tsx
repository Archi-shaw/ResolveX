"use client";

import { useMemo, useState } from "react";
import {
  Download,
  Filter,
  Plus,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

type Ticket = {
  id: string;
  title: string;
  desc: string;
  priority: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  status: "Open" | "In Progress" | "Resolved";
  assignee: string;
  date: string;
};

const initialTickets: Ticket[] = [
  {
    id: "#RX-8291",
    title: "API Gateway Latency Spike",
    desc: "System latency exceeded 500ms threshold...",
    priority: "CRITICAL",
    status: "In Progress",
    assignee: "Alex Rivera",
    date: "Oct 24, 2024",
  },
  {
    id: "#RX-8288",
    title: "Auth0 Integration Error",
    desc: "SSO loop detected for regional offices in EMEA...",
    priority: "HIGH",
    status: "Open",
    assignee: "Sarah Chen",
    date: "Oct 23, 2024",
  },
  {
    id: "#RX-8285",
    title: "Database Index Optimization",
    desc: "Running slow queries analysis on production shard...",
    priority: "MEDIUM",
    status: "In Progress",
    assignee: "Marcus King",
    date: "Oct 23, 2024",
  },
  {
    id: "#RX-8281",
    title: "Mobile App UI Regression",
    desc: "Button overlap issues on iOS 17.2 devices...",
    priority: "LOW",
    status: "Resolved",
    assignee: "Elena Voss",
    date: "Oct 22, 2024",
  },
];

const ITEMS_PER_PAGE = 4;

const emptyForm: Omit<Ticket, "id" | "date"> = {
  title: "",
  desc: "",
  priority: "MEDIUM",
  status: "Open",
  assignee: "",
};

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>(initialTickets);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const filteredTickets = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return tickets.filter((ticket) => {
      const matchesSearch =
        !keyword ||
        ticket.id.toLowerCase().includes(keyword) ||
        ticket.title.toLowerCase().includes(keyword) ||
        ticket.desc.toLowerCase().includes(keyword) ||
        ticket.assignee.toLowerCase().includes(keyword);

      const matchesStatus =
        statusFilter === "All" || ticket.status === statusFilter;

      const matchesPriority =
        priorityFilter === "All" || ticket.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tickets, search, statusFilter, priorityFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTickets.length / ITEMS_PER_PAGE)
  );

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  const paginatedTickets = filteredTickets.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const showingFrom = filteredTickets.length === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(
    startIndex + ITEMS_PER_PAGE,
    filteredTickets.length
  );

  function resetToFirstPage() {
    setCurrentPage(1);
  }

  function handleAddTicket(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextNumber =
      Math.max(
        0,
        ...tickets.map((ticket) => Number(ticket.id.replace("#RX-", "")) || 0)
      ) + 1;

    const newTicket: Ticket = {
      id: `#RX-${nextNumber}`,
      title: form.title.trim(),
      desc: form.desc.trim(),
      priority: form.priority,
      status: form.status,
      assignee: form.assignee.trim(),
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    };

    setTickets((prev) => [newTicket, ...prev]);
    setForm(emptyForm);
    setShowForm(false);
    setCurrentPage(1);
  }

  function updateTicket(id: string, updates: Partial<Ticket>) {
    setTickets((prev) =>
      prev.map((ticket) =>
        ticket.id === id ? { ...ticket, ...updates } : ticket
      )
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-white">
            Support Tickets
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Manage and track your active support requests across the organization.
          </p>
        </div>

        <button
          onClick={() => setShowForm((prev) => !prev)}
          className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500"
        >
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? "Close" : "New Ticket"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleAddTicket}
          className="rounded-2xl border border-slate-800 bg-[#0b0b10] p-5"
        >
          <h2 className="mb-4 text-lg font-semibold text-white">
            Add New Ticket
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Ticket title"
              className="h-12 rounded-xl border border-slate-800 bg-[#09090d] px-4 text-sm text-slate-300 outline-none placeholder:text-slate-600 focus:border-violet-400/40"
            />

            <input
              required
              value={form.assignee}
              onChange={(e) => setForm({ ...form, assignee: e.target.value })}
              placeholder="Assignee name"
              className="h-12 rounded-xl border border-slate-800 bg-[#09090d] px-4 text-sm text-slate-300 outline-none placeholder:text-slate-600 focus:border-violet-400/40"
            />

            <select
              value={form.priority}
              onChange={(e) =>
                setForm({
                  ...form,
                  priority: e.target.value as Ticket["priority"],
                })
              }
              className="h-12 rounded-xl border border-slate-800 bg-[#09090d] px-4 text-sm text-slate-300 outline-none focus:border-violet-400/40"
            >
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>

            <select
              value={form.status}
              onChange={(e) =>
                setForm({
                  ...form,
                  status: e.target.value as Ticket["status"],
                })
              }
              className="h-12 rounded-xl border border-slate-800 bg-[#09090d] px-4 text-sm text-slate-300 outline-none focus:border-violet-400/40"
            >
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>

            <textarea
              required
              value={form.desc}
              onChange={(e) => setForm({ ...form, desc: e.target.value })}
              placeholder="Ticket description"
              className="min-h-24 rounded-xl border border-slate-800 bg-[#09090d] px-4 py-3 text-sm text-slate-300 outline-none placeholder:text-slate-600 focus:border-violet-400/40 md:col-span-2"
            />
          </div>

          <div className="mt-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setForm(emptyForm);
              }}
              className="rounded-lg border border-slate-800 px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500"
            >
              Add Ticket
            </button>
          </div>
        </form>
      )}

      <div className="rounded-2xl border border-slate-800 bg-[#0b0b10] p-4">
        <div className="flex flex-col gap-3 xl:flex-row">
          <div className="relative flex-1">
            <Filter className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                resetToFirstPage();
              }}
              placeholder="Filter tickets by title, ID, description, or assignee..."
              className="h-12 w-full rounded-xl border border-slate-800 bg-[#09090d] pl-11 pr-4 text-sm text-slate-300 outline-none placeholder:text-slate-600 focus:border-violet-400/40"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              resetToFirstPage();
            }}
            className="h-12 rounded-xl border border-slate-800 bg-[#09090d] px-4 text-sm text-slate-300 outline-none focus:border-violet-400/40"
          >
            <option value="All">Status: All</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value);
              resetToFirstPage();
            }}
            className="h-12 rounded-xl border border-slate-800 bg-[#09090d] px-4 text-sm text-slate-300 outline-none focus:border-violet-400/40"
          >
            <option value="All">Priority: All</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>

          <button className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#09090d] px-5 py-2 text-sm text-slate-300">
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0b0b10]">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-white/[0.04] text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-6 py-5">Ticket ID</th>
                <th className="px-6 py-5">Title</th>
                <th className="px-6 py-5">Priority</th>
                <th className="px-6 py-5">Status</th>
                <th className="px-6 py-5">Assignee</th>
                <th className="px-6 py-5">Created Date</th>
              </tr>
            </thead>

            <tbody>
              {paginatedTickets.length > 0 ? (
                paginatedTickets.map((ticket) => (
                  <tr
                    key={ticket.id}
                    className="border-t border-white/5 transition hover:bg-white/[0.02]"
                  >
                    <td className="px-6 py-6 font-semibold text-violet-300">
                      {ticket.id}
                    </td>

                    <td className="px-6 py-6">
                      <p className="font-semibold text-slate-200">
                        {ticket.title}
                      </p>
                      <p className="mt-1 max-w-[260px] text-sm leading-5 text-slate-500">
                        {ticket.desc}
                      </p>
                    </td>

                    <td className="px-6 py-6">
                      <select
                        value={ticket.priority}
                        onChange={(e) =>
                          updateTicket(ticket.id, {
                            priority: e.target.value as Ticket["priority"],
                          })
                        }
                        className="rounded-lg border border-slate-700 bg-[#09090d] px-3 py-2 text-sm text-slate-300 outline-none focus:border-violet-400/40"
                      >
                        <option value="CRITICAL">Critical</option>
                        <option value="HIGH">High</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="LOW">Low</option>
                      </select>
                    </td>

                    <td className="px-6 py-6">
                      <select
                        value={ticket.status}
                        onChange={(e) =>
                          updateTicket(ticket.id, {
                            status: e.target.value as Ticket["status"],
                          })
                        }
                        className="rounded-lg border border-slate-700 bg-[#09090d] px-3 py-2 text-sm text-slate-300 outline-none focus:border-violet-400/40"
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </td>

                    <td className="px-6 py-6">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-500/20 text-xs font-semibold text-violet-200">
                          {ticket.assignee
                            .split(" ")
                            .filter(Boolean)
                            .map((word) => word[0])
                            .join("")}
                        </div>

                        <span className="text-sm text-slate-300">
                          {ticket.assignee}
                        </span>
                      </div>
                    </td>

                    <td className="px-6 py-6 text-sm text-slate-400">
                      {ticket.date}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={6}
                    className="border-t border-white/5 px-6 py-10 text-center text-sm text-slate-400"
                  >
                    No tickets found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/5 px-6 py-5 md:flex-row md:items-center md:justify-between">
          <p className="text-sm text-slate-400">
            Showing{" "}
            <span className="text-white">
              {showingFrom} - {showingTo}
            </span>{" "}
            of <span className="text-white">{filteredTickets.length}</span>{" "}
            tickets
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1).map(
              (page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold ${
                    currentPage === page
                      ? "bg-violet-300 text-black"
                      : "text-slate-400 hover:bg-white/5"
                  }`}
                >
                  {page}
                </button>
              )
            )}

            <button
              disabled={currentPage === totalPages}
              onClick={() =>
                setCurrentPage((page) => Math.min(totalPages, page + 1))
              }
              className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}