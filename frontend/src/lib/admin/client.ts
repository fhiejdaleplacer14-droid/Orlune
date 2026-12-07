import { ApiError } from "@/lib/api/client";
import type { ApiErrorBody } from "@/types/api";

/**
 * Browser-only client for the admin API (Sanctum SPA cookie auth, ADR-0001).
 * The session lives in an HttpOnly cookie; writes carry the XSRF-TOKEN cookie back as a header.
 * Authorization is enforced by Laravel on every request, never by this client.
 */

function apiBase(): string {
  const url = process.env.NEXT_PUBLIC_API_URL;
  if (!url) throw new Error("API base URL is not configured (NEXT_PUBLIC_API_URL).");
  return url.replace(/\/$/, "");
}

function xsrfToken(): string | null {
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

async function refreshCsrfCookie(): Promise<void> {
  await fetch(`${new URL(apiBase()).origin}/sanctum/csrf-cookie`, { credentials: "include" });
}

type Method = "GET" | "POST" | "PUT" | "DELETE";

async function send(method: Method, path: string, body?: unknown): Promise<Response> {
  const token = xsrfToken();
  return fetch(`${apiBase()}/admin${path}`, {
    method,
    credentials: "include",
    headers: {
      Accept: "application/json",
      "X-Requested-With": "XMLHttpRequest",
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(token ? { "X-XSRF-TOKEN": token } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

export async function adminRequest<T>(method: Method, path: string, body?: unknown): Promise<T> {
  if (method !== "GET" && !xsrfToken()) await refreshCsrfCookie();

  let res = await send(method, path, body);

  // 419 = CSRF token expired (e.g. the session rotated). Fetch a fresh one and retry once.
  if (res.status === 419) {
    await refreshCsrfCookie();
    res = await send(method, path, body);
  }

  if (!res.ok) {
    const errorBody = (await res.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(res.status, errorBody);
  }

  return (res.status === 204 ? undefined : await res.json()) as T;
}

export const adminApi = {
  get: <T>(path: string) => adminRequest<T>("GET", path),
  post: <T>(path: string, body?: unknown) => adminRequest<T>("POST", path, body ?? {}),
  put: <T>(path: string, body: unknown) => adminRequest<T>("PUT", path, body),
  delete: (path: string) => adminRequest<void>("DELETE", path),
};

/** First validation message per field from a 422, keyed like the API ("images.0.media_id"). */
export function fieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError) || !error.body?.errors) return {};
  return Object.fromEntries(Object.entries(error.body.errors).map(([field, messages]) => [field, messages[0]]));
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 403) return "Your role doesn't allow this action.";
    return error.body?.message ?? `Request failed (${error.status}).`;
  }
  return "Couldn't reach the API. Check your connection and try again.";
}
