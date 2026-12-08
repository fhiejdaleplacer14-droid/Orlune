import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

/** Cache tags the backend may refresh (see `cacheTag` calls in src/lib/api/public.ts). */
const REVALIDATABLE_TAGS =["home", "products", "articles", "categories", "brands", "collections", "settings"] as const;

function sameSecret(given: string, expected: string): boolean {
  // Hash first so both sides have equal length, then compare in constant time.
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

/**
 * Called by Laravel after an admin saves content (App\Support\PublicSiteCache), so changes show
 * on the site at once instead of within minutes. Needs the shared REVALIDATE_SECRET.
 */
export async function POST(request: Request): Promise<Response> {
  const secret = process.env.REVALIDATE_SECRET;
  const given = request.headers.get("x-revalidate-secret") ?? "";
  if (!secret || !sameSecret(given, secret)) {
    return Response.json({ message: "Not allowed." }, { status: 401 });
  }

  let requested: unknown;
  try {
    requested = ((await request.json()) as { tags?: unknown }).tags;
  } catch {
    return Response.json({ message: "Send JSON with a tags list." }, { status: 400 });
  }

  const tags = Array.isArray(requested)
    ? REVALIDATABLE_TAGS.filter((tag) => requested.includes(tag))
    : [];
  // Called from outside a Server Action: expire at once so the next visitor gets fresh data.
  for (const tag of tags) revalidateTag(tag, { expire: 0 });

  return Response.json({ revalidated: tags });
}
