import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { cloudinaryUrl } from "@/lib/cloudinary";
import type { Media } from "@/types/public";

interface PageMetadataInput {
  title: string;
  description: string;
  /** Path of the page, e.g. "/blog/capsule-wardrobe". Used for the canonical and share links. */
  path: string;
  /** The page's own picture. Without one, the default ORLUNE card is shared. */
  image?: Media | null;
  /** Use the title as-is, without " · ORLUNE" added. */
  absoluteTitle?: boolean;
  article?: { publishedTime?: string | null; author?: string | null };
}

const SHARE_WIDTH = 1200;
const SHARE_HEIGHT = 630;
/** Made by app/opengraph-image.tsx. Pages set their own share tags, so they must name it themselves. */
const DEFAULT_CARD = {
  url: "/opengraph-image",
  width: SHARE_WIDTH,
  height: SHARE_HEIGHT,
  alt: `${siteConfig.name}: ${siteConfig.tagline}`,
};

/**
 * Title, description, canonical link and share tags (Open Graph and X) for a public page.
 * Every public page uses this, so search results and link previews always match the page.
 */
export function pageMetadata({ title, description, path, image, absoluteTitle = false, article }: PageMetadataInput): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} · ${siteConfig.name}`;
  const images = [
    image
      ? {
          url: cloudinaryUrl(image.url, { width: SHARE_WIDTH, aspect: `${SHARE_WIDTH}:${SHARE_HEIGHT}` }),
          width: SHARE_WIDTH,
          height: SHARE_HEIGHT,
          alt: image.alt,
        }
      : DEFAULT_CARD,
  ];

  const shared = { title: fullTitle, description, images };

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      ...shared,
      siteName: siteConfig.name,
      locale: "en_US",
      url: path,
      ...(article
        ? {
            type: "article",
            ...(article.publishedTime ? { publishedTime: article.publishedTime } : {}),
            ...(article.author ? { authors: [article.author] } : {}),
          }
        : { type: "website" }),
    },
    twitter: { card: "summary_large_image", ...shared },
  };
}
