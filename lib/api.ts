// Browser-side API client, ported from LocalButcher_Customer_App/src/api/client.ts.
// Call it from client components only: the backend rate-limits by IP.

// Dev builds default to the local backend so testing never touches live data.
const BASE =
  process.env.NEXT_PUBLIC_API_URL ??
  (process.env.NODE_ENV === "production" ? "https://api.localbutcher.in/api/v1" : "http://localhost:3000/api/v1");

const ACCESS = "lb_access_token";
const REFRESH = "lb_refresh_token";

export class ApiError extends Error {
  status: number; // 0 = never reached the server
  code?: string;
  constructor(status: number, message: string, code?: string) {
    super(message); // always safe to show to a customer
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

// shortcut: tokens live in localStorage, so an XSS bug could read them. Move to httpOnly cookies if the backend supports it.
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((l) => l());

// For useSyncExternalStore. "storage" covers a login or logout in another tab.
export function subscribeAuth(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export const hasSession = () => !!localStorage.getItem(ACCESS);

export function saveTokens(accessToken: string, refreshToken: string) {
  localStorage.setItem(ACCESS, accessToken);
  localStorage.setItem(REFRESH, refreshToken);
  changed();
}

export function clearTokens() {
  localStorage.removeItem(ACCESS);
  localStorage.removeItem(REFRESH);
  changed();
}

export async function logout() {
  const refreshToken = localStorage.getItem(REFRESH);
  try {
    if (refreshToken) await api("/auth/logout", { method: "POST", body: JSON.stringify({ refreshToken }) });
  } catch {
    // best effort: this device is logged out even if the server can't be reached
  } finally {
    clearTokens();
  }
}

async function request(path: string, init: RequestInit) {
  try {
    return await fetch(`${BASE}${path}`, { signal: AbortSignal.timeout(15_000), ...init });
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your internet connection and try again.");
  }
}

// Only 400/409/422 messages are written for customers; everything else gets a generic line.
function toError(status: number, body: { error?: { message?: string; code?: string } } | null) {
  const generic =
    status === 429 ? "Too many attempts. Please wait a moment and try again."
    : status === 404 ? "We couldn't find what you were looking for."
    : "Something went wrong. Please try again.";
  const trusted = status === 400 || status === 409 || status === 422;
  return new ApiError(status, (trusted && body?.error?.message) || generic, body?.error?.code);
}

function expired() {
  clearTokens();
  return new ApiError(401, "Your session has expired. Please log in again.", "SESSION_EXPIRED");
}

// Refresh tokens rotate, so only one refresh may run at a time.
let pending: Promise<void> | undefined;

function refresh(staleAccess: string) {
  const run = async () => {
    if (localStorage.getItem(ACCESS) !== staleAccess) return; // another call already refreshed or logged out
    const refreshToken = localStorage.getItem(REFRESH);
    if (!refreshToken) throw expired();
    const res = await request("/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (res.status === 401 || res.status === 403) throw expired();
    const body = await res.json().catch(() => null);
    // A server fault or rate limit must not log the customer out.
    if (!res.ok) throw toError(res.status, body);
    const data = body?.data ?? body;
    if (!data?.accessToken || !data?.refreshToken) throw toError(500, null);
    saveTokens(data.accessToken, data.refreshToken);
  };
  // The lock covers other tabs; it only exists on https and localhost.
  pending ??= Promise.resolve(globalThis.navigator?.locks ? navigator.locks.request("lb-refresh", run) : run()).finally(
    () => (pending = undefined),
  );
  return pending;
}

export async function api<T>(path: string, init: RequestInit = {}, retried = false): Promise<T> {
  const token = localStorage.getItem(ACCESS);
  const headers = new Headers(init.headers);
  if (typeof init.body === "string") headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await request(path, { ...init, headers });

  if (res.status === 401) {
    if (!token) throw new ApiError(401, "Please log in to continue.", "LOGIN_REQUIRED");
    if (retried) throw expired();
    await refresh(token);
    return api<T>(path, init, true);
  }
  if (res.status === 204) return undefined as T;

  const body = await res.json().catch(() => null);
  if (!res.ok) throw toError(res.status, body);
  return (body?.data ?? body) as T;
}
