import type { PageMeta } from "@/types/public";
import { apiFetch, ApiError } from "./client";

/**
 * Outcome of a public API read. Plain data (no class instances), so it can be
 * returned from a `'use cache'` function.
 */
export type Loaded<T> = { status: "ok"; data: T } | { status: "not_found" } | { status: "unavailable" };

interface RequestOptions {
  /** Keep `meta` from a paginated response: resolves to `{ data, meta }`. */
  paginated?: boolean;
  /** Keep the top-level `related` block of a detail response: resolves to `{ data, related }`. */
  withRelated?: boolean;
}

/** GETs a public endpoint and unwraps the Laravel resource envelope. Never throws. */
export async function request<T>(path: string, options: RequestOptions = {}): Promise<Loaded<T>> {
  try {
    const body = (await apiFetch<unknown>(path)) as { data: unknown; meta?: PageMeta; related?: unknown };

    if (options.paginated) {
      const meta = body.meta as PageMeta;
      const page = {
        current_page: meta.current_page,
        last_page: meta.last_page,
        per_page: meta.per_page,
        total: meta.total,
        from: meta.from,
        to: meta.to,
      };
      return { status: "ok", data: { data: body.data, meta: page } as T };
    }
    if (options.withRelated) return { status: "ok", data: { data: body.data, related: body.related } as T };
    return { status: "ok", data: body.data as T };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return { status: "not_found" };
    console.error(`[api] GET ${path} failed:`, error instanceof Error ? error.message : error);
    return { status: "unavailable" };
  }
}
