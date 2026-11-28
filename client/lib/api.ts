/**
 * Typed fetch wrapper for the ResolveX API.
 *
 * - Auth lives in HttpOnly cookies set by the backend; tokens never touch JS.
 * - Every request carries `X-Requested-With`, which the API requires for
 *   cookie-authenticated writes (CSRF protection).
 * - A 401 triggers one silent refresh (`/auth/refresh/`) and a retry.
 */

export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000").replace(/\/$/, "");

const ORG_STORAGE_KEY = "rx_active_org";

export class ApiError extends Error {
  status: number;
  code?: string;
  errors?: unknown;

  constructor(status: number, message: string, code?: string, errors?: unknown) {
    super(message);
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

type Params = Record<string, string | number | boolean | null | undefined>;

export type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  params?: Params;
  form?: FormData;
  /** internal: whether a 401 may trigger a refresh + retry */
  retry?: boolean;
};

let unauthorizedHandler: (() => void) | null = null;
let refreshInFlight: Promise<boolean> | null = null;

export function onUnauthorized(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

export function getActiveOrg(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ORG_STORAGE_KEY);
}

export function setActiveOrg(slug: string | null) {
  if (typeof window === "undefined") return;
  if (slug) window.localStorage.setItem(ORG_STORAGE_KEY, slug);
  else window.localStorage.removeItem(ORG_STORAGE_KEY);
}

export function buildUrl(path: string, params?: Params) {
  const url = new URL(`${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

function headers(json: boolean): HeadersInit {
  const h: Record<string, string> = { "X-Requested-With": "XMLHttpRequest", Accept: "application/json" };
  if (json) h["Content-Type"] = "application/json";
  const org = getActiveOrg();
  if (org) h["X-Organisation"] = org;
  return h;
}

async function refreshSession(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = fetch(buildUrl("/api/v1/auth/refresh/"), {
      method: "POST",
      credentials: "include",
      headers: headers(false),
    })
      .then((res) => res.ok)
      .catch(() => false)
      .finally(() => {
        // Concurrent callers already hold this promise; clear it so the next 401 refreshes again.
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

async function parse(res: Response) {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export async function api<T = unknown>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, params, form, retry = true } = options;
  let res: Response;
  try {
    res = await fetch(buildUrl(path, params), {
      method,
      credentials: "include",
      headers: headers(!form && body !== undefined),
      body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
    });
  } catch {
    throw new ApiError(0, "Cannot reach the ResolveX API. Check your connection and try again.", "network_error");
  }

  if (res.status === 401 && retry && !path.startsWith("/api/v1/auth/refresh")) {
    if (await refreshSession()) {
      return api<T>(path, { ...options, retry: false });
    }
    unauthorizedHandler?.();
  }

  const data = await parse(res);
  if (!res.ok) {
    const detail =
      (data && typeof data === "object" && "detail" in data && typeof data.detail === "string" && data.detail) ||
      res.statusText ||
      "Request failed";
    const code = data && typeof data === "object" && "code" in data ? String(data.code) : undefined;
    const errors = data && typeof data === "object" && "errors" in data ? data.errors : undefined;
    throw new ApiError(res.status, detail, code, errors);
  }
  return data as T;
}

/** Download an authenticated file (attachments) without exposing tokens. */
export async function downloadFile(path: string, filename: string) {
  const res = await fetch(buildUrl(path), { credentials: "include", headers: headers(false) });
  if (!res.ok) {
    const data = await parse(res);
    throw new ApiError(res.status, (data as { detail?: string })?.detail || "Download failed");
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function errorMessage(err: unknown, fallback = "Something went wrong") {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error) return err.message;
  return fallback;
}
