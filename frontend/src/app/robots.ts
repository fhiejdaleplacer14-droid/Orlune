import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { isIndexingAllowed, robotsRules } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return robotsRules(siteConfig.url, isIndexingAllowed());
}
