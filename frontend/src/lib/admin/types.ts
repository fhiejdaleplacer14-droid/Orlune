/** Admin API shapes (backend/app/Http/Resources/Admin). */

export type Role = "admin" | "editor";

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface Paginated<T> {
  data: T[];
  meta: { current_page: number; last_page: number; per_page: number; total: number };
}

export interface Media {
  id: number;
  public_id: string;
  url: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
  alt_text: string | null;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  status: "active" | "hidden";
  image_media_id: number | null;
  image: Media | null;
  meta_title: string | null;
  meta_description: string | null;
  products_count?: number;
  articles_count?: number;
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  logo_media_id: number | null;
  logo: Media | null;
  products_count?: number;
}

export type PublishStatus = "draft" | "published" | "archived";

export interface Specification {
  label: string;
  value: string;
}

export interface ProductImage {
  media_id: number;
  alt_text: string | null;
  display_order: number;
  media: Media;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  category_id: number;
  category?: { id: number; name: string };
  brand_id: number | null;
  brand?: { id: number; name: string } | null;
  short_description: string;
  description: string;
  editorial_review: string | null;
  specifications: Specification[];
  pros: string[];
  cons: string[];
  rating: number | null;
  meta_title: string | null;
  meta_description: string | null;
  status: PublishStatus;
  published_at: string | null;
  is_live: boolean;
  images?: ProductImage[];
  affiliate_links_count?: number;
  updated_at: string;
}

export type ActiveStatus = "active" | "inactive";

export interface Merchant {
  id: number;
  name: string;
  slug: string;
  website_url: string;
  status: ActiveStatus;
  logo_media_id: number | null;
  logo: Media | null;
  affiliate_programs_count?: number;
}

export interface AffiliateProgram {
  id: number;
  merchant_id: number;
  merchant?: { id: number; name: string };
  program_name: string;
  region: string | null;
  tracking_configuration: Record<string, string | null>;
  disclosure_text: string | null;
  status: ActiveStatus;
  affiliate_links_count?: number;
}

export interface AffiliateLink {
  id: number;
  product_id: number;
  affiliate_program_id: number;
  affiliate_program?: AffiliateProgram;
  destination_url: string;
  tracking_label: string | null;
  is_primary: boolean;
  status: ActiveStatus;
  clicks_count?: number;
}

export interface Activity {
  id: number;
  action: "created" | "updated" | "deleted" | "published" | "scheduled" | "archived" | "unpublished";
  subject_type: string;
  subject_id: number | null;
  subject_label: string;
  user: string | null;
  created_at: string;
}

export interface Dashboard {
  totals: {
    published_products: number;
    articles: number;
    categories: number;
    affiliate_clicks: number;
    page_views_30_days: number;
    unread_messages: number;
  };
  most_clicked_products: { period_days: number; items: { id: number; name: string; slug: string; clicks: number }[] };
  recent_articles: { id: number; title: string; slug: string; published_at: string }[];
  recent_activity: Activity[];
}

export type ArticleType = "review" | "buying_guide" | "comparison" | "recommendation" | "lifestyle" | "tutorial";
export type ArticleStatus = "draft" | "scheduled" | "published" | "archived";

/** A product chosen for an article or collection, as the admin shows it. */
export interface PickedProduct {
  id: number;
  name: string;
  slug: string;
  rating: number | null;
  is_live: boolean;
  image: Media | null;
  note?: string | null;
}

export interface Article {
  id: number;
  title: string;
  slug: string;
  type: ArticleType;
  category_id: number | null;
  category?: { id: number; name: string } | null;
  excerpt: string;
  /** Only on single-article responses. */
  content?: string;
  cover_media_id: number | null;
  cover?: Media | null;
  meta_title: string | null;
  meta_description: string | null;
  reading_time_minutes: number;
  status: ArticleStatus;
  published_at: string | null;
  is_live: boolean;
  author?: { id: number; name: string };
  tags?: { id: number; name: string }[];
  products?: PickedProduct[];
  clicks_count?: number;
  updated_at: string;
}

export interface Collection {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  cover_media_id: number | null;
  cover?: Media | null;
  meta_title: string | null;
  meta_description: string | null;
  status: PublishStatus;
  published_at: string | null;
  is_live: boolean;
  products?: PickedProduct[];
  products_count?: number;
  updated_at: string;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
  articles_count?: number;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  topic: "general" | "product_suggestion" | "correction" | "partnership";
  message: string;
  read_at: string | null;
  created_at: string;
}

export const SOCIAL_NETWORKS = ["instagram", "pinterest", "tiktok", "facebook", "youtube"] as const;
export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number];

export interface Settings {
  site_name: string;
  tagline: string | null;
  contact_email: string | null;
  social_links: Partial<Record<SocialNetwork, string>>;
  default_seo: { title: string; description: string };
  affiliate_disclosure: string;
  amazon_associates_disclosure: string | null;
  home_featured_article_id: number | null;
  home_featured_collection_ids: number[];
}

export interface Analytics {
  range: { from: string; to: string; days: number; timezone: string };
  totals: { page_views: number; product_views: number; article_views: number; clicks: number };
  daily: { date: string; views: number; clicks: number }[];
  top_viewed_products: { id: number; name: string; slug: string; views: number; clicks: number }[];
  top_clicked_products: { id: number; name: string; slug: string; views: number; clicks: number }[];
  articles: { id: number; title: string; slug: string; views: number; clicks: number }[];
  sources: { host: string | null; views: number; clicks: number }[];
}

export interface UploadSignature {
  allowed_formats: string;
  folder: string;
  timestamp: number;
  signature: string;
  api_key: string;
  upload_url: string;
  max_bytes: number;
}
