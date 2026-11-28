import { describe, expect, it } from "vitest";
import { formatBytes, formatDuration, humanize, initials, timeAgo } from "@/lib/format";
import { grantableRoles, homeFor, ticketPath } from "@/lib/roles";

describe("roles", () => {
  it("routes each role to its own area", () => {
    expect(homeFor("ADMIN")).toBe("/admin");
    expect(homeFor("AGENT")).toBe("/agent");
    expect(homeFor(undefined)).toBe("/user");
  });

  it("mirrors the server's invitation escalation rules", () => {
    expect(grantableRoles("ADMIN")).toEqual(["ADMIN", "MANAGER", "AGENT", "USER"]);
    expect(grantableRoles("MANAGER")).toEqual(["AGENT", "USER"]);
    expect(grantableRoles("AGENT")).toEqual([]);
    expect(grantableRoles("USER")).toEqual([]);
  });

  it("builds ticket paths per area", () => {
    expect(ticketPath("/agent", 7)).toBe("/agent/tasks/7");
    expect(ticketPath("/manager", 7)).toBe("/manager/tickets/7");
  });
});

describe("format", () => {
  it("formats durations", () => {
    expect(formatDuration(null)).toBe("—");
    expect(formatDuration(42)).toBe("42s");
    expect(formatDuration(125)).toBe("2m");
    expect(formatDuration(3 * 3600 + 5 * 60)).toBe("3h 5m");
    expect(formatDuration(3 * 86400 + 2 * 3600)).toBe("3d 2h");
  });

  it("formats relative time", () => {
    const now = Date.parse("2026-01-10T12:00:00Z");
    expect(timeAgo("2026-01-10T11:59:50Z", now)).toBe("just now");
    expect(timeAgo("2026-01-10T11:30:00Z", now)).toBe("30m ago");
    expect(timeAgo("2026-01-08T12:00:00Z", now)).toBe("2d ago");
  });

  it("formats misc values", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(2048)).toBe("2.0 KB");
    expect(humanize("ticket.status_changed")).toBe("Ticket status changed");
    expect(initials("Ada Lovelace")).toBe("AL");
    expect(initials("ari@northwind.test")).toBe("A");
  });
});
