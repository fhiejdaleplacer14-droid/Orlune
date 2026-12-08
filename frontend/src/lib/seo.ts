import type { MetadataRoute } from "next";
import type { SitemapData } from "@/types/public";

/**
 * Search engines may index the site only when `NEXT_PUBLIC_ALLOW_INDEXING` is "true".
 * It stays off until launch on the real domain (Phase 7), so test addresses never get indexed.
 */
export function isIndexingAllowed(): boolean {
  return process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
}

type ChangeFrequency = NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;

export const STATIC_PAGES: { path: string; priority: number; changeFrequency: ChangeFrequency }[] = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/blog", priority: 0.9, changeFrequency: "daily" },
  { path: "/explore", priority: 0.9, changeFrequency: "daily" },
  { path: "/collections", priority: 0.7, changeFrequency: "weekly" },
  { path: "/categories", priority: 0.6, changeFrequency: "weekly" },
  { path: "/brands", priority: 0.6, changeFrequency: "weekly" },
  { path: "/about", priority: 0.4, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.3, changeFrequency: "yearly" },
  { path: "/affiliate-disclosure", priority: 0.3, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.2, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.2, changeFrequency: "yearly" },
  { path: "/cookies", priority: 0.2, changeFrequency: "yearly" },
];

/** Where each kind of content lives on the site, and how much it matters for search. */
const CONTENT_PAGES: { key: keyof SitemapData; base: string; priority: number }[] = [
  { key: "articles", base: "/blog", priority: 0.8 },
  { key: "products", base: "/products", priority: 0.8 },
  { key: "collections", base: "/collections", priority: 0.7 },
  { key: "categories", base: "/categories", priority: 0.6 },
  { key: "brands", base: "/brands", priority: 0.5 },
];

const trimSlash = (url: string) => url.replace(/\/+$/, "");

/** The sitemap: static pages, then every public content page (or only the static ones if the API is down). */
export function sitemapEntries(siteUrl: string, content: SitemapData | null): MetadataRoute.Sitemap {
  const base = trimSlash(siteUrl);
  const entries: MetadataRoute.Sitemap = STATIC_PAGES.map((page) => ({
    url: `${base}${page.path}`,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));

  if (!content) return entries;

  for (const { key, base: path, priority } of CONTENT_PAGES) {
    for (const entry of content[key]) {
      entries.push({
        url: `${base}${path}/${encodeURIComponent(entry.slug)}`,
        lastModified: entry.updated_at ? new Date(entry.updated_at) : undefined,
        changeFrequency: "weekly",
        priority,
      });
    }
  }

  return entries;
}

/** robots.txt: crawl the public site only, or nothing at all while indexing is off. */
export function robotsRules(siteUrl: string, allowIndexing: boolean): MetadataRoute.Robots {
  if (!allowIndexing) return { rules: { userAgent: "*", disallow: "/" } };

  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api"] },
    sitemap: `${trimSlash(siteUrl)}/sitemap.xml`,
  };
}
