import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getSitemap } from "@/lib/api/public";
import { sitemapEntries } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const result = await getSitemap();
  return sitemapEntries(siteConfig.url, result.status === "ok" ? result.data : null);
}
