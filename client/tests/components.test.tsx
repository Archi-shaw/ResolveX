import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { PriorityBadge, StatusBadge, EmptyState, ErrorState } from "@/components/app/ui";
import { TicketForm } from "@/components/app/tickets/TicketForm";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("badges and states", () => {
  it("renders human labels for status and priority", () => {
    render(
      <>
        <StatusBadge status="IN_PROGRESS" />
        <PriorityBadge priority="URGENT" />
      </>
    );
    expect(screen.getByText("In progress")).toBeTruthy();
    expect(screen.getByText("Urgent")).toBeTruthy();
  });

  it("renders empty and error states with retry", () => {
    const retry = vi.fn();
    render(
      <>
        <EmptyState title="No tickets yet" />
        <ErrorState error={new Error("boom")} onRetry={retry} />
      </>
    );
    expect(screen.getByText("No tickets yet")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("boom");
    fireEvent.click(screen.getByText("Retry"));
    expect(retry).toHaveBeenCalledOnce();
  });
});

describe("TicketForm", () => {
  it("validates required fields without calling the API", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<TicketForm onSaved={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Create ticket" }));
    expect(screen.getByText("Give the ticket a short title")).toBeTruthy();
    expect(screen.getByText("Describe the problem so the team can help")).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("submits a valid ticket and reports server errors", async () => {
    const saved = vi.fn();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ detail: "Priority must be one of LOW" }), { status: 400 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ticket: { id: 9, title: "VPN down" } }), { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<TicketForm onSaved={saved} />);
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "VPN down" } });
    fireEvent.change(screen.getByLabelText("Description"), { target: { value: "Cannot connect" } });
    fireEvent.change(screen.getByLabelText("Priority"), { target: { value: "URGENT" } });

    fireEvent.click(screen.getByRole("button", { name: "Create ticket" }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("Priority must be one of LOW"));

    fireEvent.click(screen.getByRole("button", { name: "Create ticket" }));
    await waitFor(() => expect(saved).toHaveBeenCalledWith({ id: 9, title: "VPN down" }));
    const body = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(body).toEqual({ title: "VPN down", description: "Cannot connect", priority: "URGENT" });
  });
});
