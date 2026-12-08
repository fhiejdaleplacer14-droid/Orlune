import { describe, expect, it } from "vitest";
import { robotsRules, sitemapEntries, STATIC_PAGES } from "./seo";

const base = "https://orlune.example";

describe("sitemapEntries", () => {
  it("lists the static pages first, as absolute URLs", () => {
    const entries = sitemapEntries(base, null);

    expect(entries.map((entry) => entry.url)).toEqual(STATIC_PAGES.map((page) => `${base}${page.path}`));
    expect(entries[0]).toMatchObject({ url: `${base}/`, priority: 1 });
  });

  it("adds every content page with its last change time", () => {
    const entries = sitemapEntries(base, {
      products: [{ slug: "linen-shirt", updated_at: "2026-12-01T10:00:00+00:00" }],
      articles: [{ slug: "capsule wardrobe", updated_at: "2026-12-02T10:00:00+00:00" }],
      collections: [{ slug: "summer", updated_at: null }],
      categories: [{ slug: "shoes", updated_at: "2026-11-01T10:00:00+00:00" }],
      brands: [{ slug: "acme", updated_at: "2026-11-02T10:00:00+00:00" }],
    });

    const urls = entries.map((entry) => entry.url);
    expect(urls).toContain(`${base}/products/linen-shirt`);
    expect(urls).toContain(`${base}/blog/capsule%20wardrobe`);
    expect(urls).toContain(`${base}/collections/summer`);
    expect(urls).toContain(`${base}/categories/shoes`);
    expect(urls).toContain(`${base}/brands/acme`);

    const product = entries.find((entry) => entry.url.endsWith("/products/linen-shirt"));
    expect(product?.lastModified).toEqual(new Date("2026-12-01T10:00:00+00:00"));
    expect(entries.find((entry) => entry.url.endsWith("/collections/summer"))?.lastModified).toBeUndefined();
  });

  it("drops a trailing slash from the base address", () => {
    expect(sitemapEntries(`${base}/`, null)[0].url).toBe(`${base}/`);
  });
});

describe("robotsRules", () => {
  it("keeps crawlers out of the admin and the API, and points to the sitemap", () => {
    const robots = robotsRules(base, true);

    expect(robots.rules).toEqual({ userAgent: "*", allow: "/", disallow: ["/admin", "/api"] });
    expect(robots.sitemap).toBe(`${base}/sitemap.xml`);
  });

  it("blocks everything while indexing is switched off", () => {
    const robots = robotsRules(base, false);

    expect(robots.rules).toEqual({ userAgent: "*", disallow: "/" });
    expect(robots.sitemap).toBeUndefined();
  });
});
