import { isStaffBrowser } from "./staff";

export type PageViewType =
  | "home"
  | "explore"
  | "blog"
  | "collections"
  | "categories"
  | "brands"
  | "page"
  | "product"
  | "article"
  | "collection"
  | "category"
  | "brand";

export interface PageView {
  type: PageViewType;
  slug?: string;
}

/** Listing paths and the detail type of the pages under them. */
const SECTIONS: Record<string, [list: PageViewType | null, detail: PageViewType]> = {
  blog: ["blog", "article"],
  products: [null, "product"],
  collections: ["collections", "collection"],
  categories: ["categories", "category"],
  brands: ["brands", "brand"],
};

/** Which page a public path is, as the page-view API names it. Unknown paths are not counted. */
export function pageViewFor(pathname: string): PageView | null {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 0) return { type: "home" };

  const [first, second, ...rest] = parts;
  if (rest.length > 0) return null;
  if (first === "explore" && !second) return { type: "explore" };

  const section = SECTIONS[first];
  if (section) {
    const [list, detail] = section;
    if (!second) return list ? { type: list } : null;
    return { type: detail, slug: decodeURIComponent(second) };
  }

  // About, Contact and the legal pages.
  return second ? null : { type: "page", slug: first };
}

/**
 * Counts one page view. Cookie-free: a form-encoded beacon carries the page and, on the
 * first page of a tab only, the referring site (other sites only). No IP or identifier is kept.
 */
export function recordPageView(view: PageView): void {
  const api = process.env.NEXT_PUBLIC_API_URL;
  if (!api || typeof navigator === "undefined" || typeof navigator.sendBeacon !== "function") return;
  if (isStaffBrowser()) return;

  const body = new URLSearchParams({ type: view.type });
  if (view.slug) body.set("slug", view.slug);

  const referrer = firstExternalReferrer();
  if (referrer) body.set("referrer", referrer);

  try {
    navigator.sendBeacon(`${api.replace(/\/$/, "")}/page-views`, body);
  } catch {
    // Counting is best-effort.
  }
}

/** document.referrer for the first page of a tab when it is another site; otherwise nothing. */
function firstExternalReferrer(): string | null {
  try {
    if (sessionStorage.getItem("orlune:visited")) return null;
    sessionStorage.setItem("orlune:visited", "1");
  } catch {
    return null;
  }

  if (!document.referrer) return null;
  try {
    return new URL(document.referrer).host === window.location.host ? null : document.referrer;
  } catch {
    return null;
  }
}
