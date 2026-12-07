import type { ApiErrorBody, ApiResponse } from "@/types/api";

/**
 * Server-side code (SSR, inside Docker) reaches Laravel over the internal network;
 * browser code uses the public URL.
 */
function baseUrl(): string {
  const url =
    typeof window === "undefined"
      ? (process.env.API_INTERNAL_URL ?? process.env.NEXT_PUBLIC_API_URL)
      : process.env.NEXT_PUBLIC_API_URL;

  if (!url) throw new Error("API base URL is not configured (NEXT_PUBLIC_API_URL).");
  return url.replace(/\/$/, "");
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly body: ApiErrorBody | null,
  ) {
    super(body?.message ?? `API request failed with status ${status}`);
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<ApiResponse<T>> {
  const res = await fetch(`${baseUrl()}${path}`, {
    ...init,
    headers: { Accept: "application/json", ...init?.headers },
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as ApiErrorBody | null;
    throw new ApiError(res.status, body);
  }

  return (await res.json()) as ApiResponse<T>;
}
