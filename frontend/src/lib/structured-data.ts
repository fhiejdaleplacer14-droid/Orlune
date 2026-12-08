import { siteConfig } from "@/config/site";
import { cloudinaryUrl } from "@/lib/cloudinary";
import type { Crumb } from "@/components/ui/breadcrumbs";
import type { Article, Media, Product, ProductCard } from "@/types/public";

/**
 * schema.org data (JSON-LD) that helps search engines understand each page.
 * ORLUNE's rating is one editor's score, so it is a `Review` by ORLUNE, never an `AggregateRating`.
 */

type Schema = Record<string, unknown>;

const CONTEXT = "https://schema.org";
const trimSlash = (url: string) => url.replace(/\/+$/, "");
const absolute = (site: string, path: string) => `${trimSlash(site)}${path}`;
const imageUrl = (media: Media) => cloudinaryUrl(media.url, { width: 1200 });

const publisher = () => ({ "@type": "Organization", name: siteConfig.name });

export function productSchema(product: Product, site: string): Schema {
  const images = product.images.length > 0 ? product.images : product.image ? [product.image] : [];
  const schema: Schema = {
    "@context": CONTEXT,
    "@type": "Product",
    name: product.name,
    description: product.short_description,
    url: absolute(site, `/products/${encodeURIComponent(product.slug)}`),
  };

  if (images.length > 0) schema.image = images.map(imageUrl);
  if (product.brand) schema.brand = { "@type": "Brand", name: product.brand.name };
  if (product.category) schema.category = product.category.name;
  if (product.rating !== null) {
    schema.review = {
      "@type": "Review",
      author: publisher(),
      ...(product.published_at ? { datePublished: product.published_at } : {}),
      ...(product.editorial_review ? { reviewBody: product.editorial_review } : {}),
      reviewRating: { "@type": "Rating", ratingValue: product.rating, bestRating: 10, worstRating: 1 },
    };
  }

  return schema;
}

export function articleSchema(article: Article, site: string): Schema {
  const url = absolute(site, `/blog/${encodeURIComponent(article.slug)}`);

  return {
    "@context": CONTEXT,
    "@type": "Article",
    headline: article.title,
    description: article.seo.description ?? article.excerpt,
    url,
    mainEntityOfPage: url,
    ...(article.cover ? { image: [imageUrl(article.cover)] } : {}),
    ...(article.published_at ? { datePublished: article.published_at } : {}),
    author: article.author ? { "@type": "Person", name: article.author.name } : publisher(),
    publisher: { ...publisher(), url: absolute(site, "/") },
  };
}

/** A ranked list of products: an article's picks or a collection. */
export function itemListSchema(products: ProductCard[], site: string): Schema {
  return {
    "@context": CONTEXT,
    "@type": "ItemList",
    itemListElement: products.map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absolute(site, `/products/${encodeURIComponent(product.slug)}`),
      name: product.name,
    })),
  };
}

export function breadcrumbSchema(crumbs: Crumb[], site: string): Schema {
  const trail: Crumb[] = [{ label: "Home", href: "/" }, ...crumbs];

  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.label,
      ...(crumb.href ? { item: absolute(site, crumb.href) } : {}),
    })),
  };
}

export function websiteSchema(site: string): Schema {
  return { "@context": CONTEXT, "@type": "WebSite", name: siteConfig.name, url: absolute(site, "/") };
}

export function organizationSchema(site: string, socialLinks: Record<string, string> = {}): Schema {
  const sameAs = Object.values(socialLinks).filter((link) => link.startsWith("https://"));

  return {
    "@context": CONTEXT,
    "@type": "Organization",
    name: siteConfig.name,
    url: absolute(site, "/"),
    logo: absolute(site, "/icon.svg"),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

/** JSON for a `<script type="application/ld+json">`, with `<`, `>` and `&` escaped so page text can't close the tag. */
export function serializeJsonLd(data: Schema | Schema[]): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replaceAll(String.fromCharCode(0x2028), "\\u2028")
    .replaceAll(String.fromCharCode(0x2029), "\\u2029");
}
