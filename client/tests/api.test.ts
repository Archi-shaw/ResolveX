import { afterEach, describe, expect, it, vi } from "vitest";
import { api, ApiError, buildUrl, onUnauthorized, setActiveOrg } from "@/lib/api";

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

afterEach(() => {
  onUnauthorized(null);
  setActiveOrg(null);
  vi.unstubAllGlobals();
});

describe("api client", () => {
  it("builds URLs and skips empty params", () => {
    const url = buildUrl("/api/v1/tickets/", { page: 2, search: "", status: undefined, sort: "-created_at" });
    expect(url).toBe("http://localhost:8000/api/v1/tickets/?page=2&sort=-created_at");
  });

  it("sends credentials, the CSRF header and the active organisation", async () => {
    const fetchMock = vi.fn().mockResolvedValue(json(200, { ok: true }));
    vi.stubGlobal("fetch", fetchMock);
    setActiveOrg("acme");
    await api("/api/v1/tickets/", { method: "POST", body: { title: "x" } });
    const [, init] = fetchMock.mock.calls[0];
    expect(init.credentials).toBe("include");
    expect(init.headers["X-Requested-With"]).toBe("XMLHttpRequest");
    expect(init.headers["X-Organisation"]).toBe("acme");
    expect(init.headers["Content-Type"]).toBe("application/json");
    expect(init.body).toBe(JSON.stringify({ title: "x" }));
  });

  it("refreshes once on 401 and retries the original request", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(json(401, { detail: "expired", code: "token_invalid" }))
      .mockResolvedValueOnce(json(200, { success: true })) // refresh
      .mockResolvedValueOnce(json(200, { id: 1 })); // retry
    vi.stubGlobal("fetch", fetchMock);
    await expect(api("/api/v1/auth/me/")).resolves.toEqual({ id: 1 });
    expect(fetchMock.mock.calls[1][0]).toContain("/api/v1/auth/refresh/");
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("signals unauthorized and throws when refresh fails", async () => {
    const handler = vi.fn();
    onUnauthorized(handler);
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce(json(401, { detail: "expired" })).mockResolvedValueOnce(json(401, { detail: "no" }))
    );
    await expect(api("/api/v1/tickets/")).rejects.toMatchObject({ status: 401 });
    expect(handler).toHaveBeenCalledOnce();
  });

  it("surfaces API error details and codes", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(json(400, { detail: "Cannot move ticket", code: "invalid_transition" })));
    const err = (await api("/api/v1/tickets/1/close/", { method: "POST" }).catch((e: unknown) => e)) as ApiError;
    expect(err).toBeInstanceOf(ApiError);
    expect(err.message).toBe("Cannot move ticket");
    expect(err.code).toBe("invalid_transition");
  });

  it("reports network failures clearly", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(api("/api/v1/tickets/")).rejects.toMatchObject({ status: 0, code: "network_error" });
  });
});
