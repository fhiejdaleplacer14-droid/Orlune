/** Shapes returned by the public Laravel API (docs/03-api-reference.md → Public Endpoints). */

export interface Media {
  public_id: string;
  url: string;
  alt: string;
  width: number;
  height: number;
}

export interface Seo {
  title: string;
  description: string | null;
}

/** Category or brand as embedded in a product. */
export interface TermSummary {
  name: string;
  slug: string;
}

/** The main store link of a product, as shown on cards. */
export interface CardOffer {
  id: number;
  merchant: string;
  /** Real affiliate destination (always https). Shown as-is: never disguised. */
  url: string;
}

export interface ProductCard {
  name: string;
  slug: string;
  short_description: string;
  rating: number | null;
  category: TermSummary | null;
  brand: TermSummary | null;
  image: Media | null;
  published_at: string | null;
  offer: CardOffer | null;
}

export interface Offer extends CardOffer {
  is_primary: boolean;
  disclosure: string | null;
}

export interface Product extends ProductCard {
  description: string;
  editorial_review: string | null;
  specifications: { label: string; value: string }[];
  pros: string[];
  cons: string[];
  images: Media[];
  offers: Offer[];
  seo: Seo;
}

export interface Category {
  name: string;
  slug: string;
  description: string | null;
  image: Media | null;
  products_count: number;
  seo: Seo;
}

export interface Brand {
  name: string;
  slug: string;
  description: string | null;
  logo: Media | null;
  products_count: number;
}

export const ARTICLE_TYPES = ["review", "buying_guide", "comparison", "recommendation", "lifestyle", "tutorial"] as const;
export type ArticleType = (typeof ARTICLE_TYPES)[number];

export interface ArticleCard {
  title: string;
  slug: string;
  excerpt: string;
  type: ArticleType;
  cover: Media | null;
  reading_time_minutes: number;
  author: { name: string } | null;
  category: TermSummary | null;
  published_at: string;
}

export interface Article extends ArticleCard {
  content: string;
  tags: TermSummary[];
  products: (ProductCard & { note: string | null })[];
  has_affiliate_links: boolean;
  seo: Seo;
}

export interface CollectionCard {
  name: string;
  slug: string;
  description: string | null;
  cover: Media | null;
  products_count?: number;
  seo: Seo;
}

export interface Collection extends CollectionCard {
  products: ProductCard[];
}

export interface PageMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
}

export interface Paginated<T> {
  data: T[];
  meta: PageMeta;
}

export interface Home {
  latest_articles: ArticleCard[];
  collections: CollectionCard[];
  trending_products: ProductCard[];
  latest_products: ProductCard[];
  /** Highest ORLUNE ratings first (rated products only). */
  top_rated_products: ProductCard[];
}

export interface SiteSettings {
  site_name: string | null;
  tagline: string | null;
  contact_email: string | null;
  default_seo: Seo | null;
  affiliate_disclosure: string | null;
  amazon_associates_disclosure: string | null;
  social_links: Record<string, string>;
}

export interface SitemapEntry {
  slug: string;
  updated_at: string | null;
}

/** Every public page's slug and last change, from `GET /sitemap`. */
export interface SitemapData {
  products: SitemapEntry[];
  articles: SitemapEntry[];
  collections: SitemapEntry[];
  categories: SitemapEntry[];
  brands: SitemapEntry[];
}
