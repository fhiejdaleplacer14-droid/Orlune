import { cacheLife, cacheTag } from "next/cache";
import type {
  Article,
  ArticleCard,
  ArticleType,
  Brand,
  Category,
  Collection,
  CollectionCard,
  Home,
  Paginated,
  Product,
  ProductCard,
  SiteSettings,
  SitemapData,
} from "@/types/public";
import { request, type Loaded } from "./request";

export type { Loaded } from "./request";

/**
 * Cached reads from the public API.
 *
 * Every fetcher returns a plain `Loaded<T>` instead of throwing, so a missing or
 * failing API (e.g. a Netlify build with no API configured) renders a
 * "temporarily unavailable" state rather than breaking the build or the page.
 * Failures are cached for seconds only (`'seconds'` also keeps them out of the
 * prerendered shell), so pages recover by themselves once the API is back.
 */

export interface RelatedProduct {
  data: Product;
  related: { products: ProductCard[]; articles: ArticleCard[] };
}

export interface RelatedArticle {
  data: Article;
  related: { articles: ArticleCard[] };
}

export interface RelatedCollection {
  data: Collection;
  related: { collections: CollectionCard[] };
}

export type ProductSort = "newest" | "popular" | "top_rated";

export interface ProductQuery {
  q?: string;
  category?: string;
  brand?: string;
  sort?: ProductSort;
  page?: number;
}

export interface ArticleQuery {
  q?: string;
  type?: ArticleType;
  tag?: string;
  category?: string;
  page?: number;
}

/** Builds `?a=1&b=2`, skipping empty values, in a stable key order so cache keys match. */
export function queryString(params: object): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params).sort(([a], [b]) => a.localeCompare(b))) {
    if (value !== undefined && value !== null && value !== "") search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : "";
}

const slugPath = (base: string, slug: string) => `${base}/${encodeURIComponent(slug)}`;

export async function getSettings(): Promise<Loaded<SiteSettings>> {
  "use cache";
  cacheTag("settings");
  const result = await request<SiteSettings>("/settings");
  if (result.status === "unavailable") cacheLife("seconds");
  else cacheLife("minutes");
  return result;
}

export async function getHome(): Promise<Loaded<Home>> {
  "use cache";
  cacheTag("home");
  const result = await request<Home>("/home");
  if (result.status === "unavailable") cacheLife("seconds");
  else cacheLife("minutes");
  return result;
}

export async function getProducts(query: ProductQuery = {}): Promise<Loaded<Paginated<ProductCard>>> {
  "use cache";
  cacheTag("products");
  const result = await request<Paginated<ProductCard>>(`/products${queryString(query)}`, { paginated: true });
  if (result.status === "unavailable") cacheLife("seconds");
  else cacheLife("minutes");
  return result;
}

export async function getProduct(slug: string): Promise<Loaded<RelatedProduct>> {
  "use cache";
  cacheTag("products", `product:${slug}`);
  const result = await request<RelatedProduct>(slugPath("/products", slug), { withRelated: true });
  if (result.status === "unavailable") cacheLife("seconds");
  else cacheLife("minutes");
  return result;
}

export async function getCategories(): Promise<Loaded<Category[]>> {
  "use cache";
  cacheTag("categories");
  const result = await request<Category[]>("/categories");
  if (result.status === "unavailable") cacheLife("seconds");
  else cacheLife("minutes");
  return result;
}

export async function getCategory(slug: string): Promise<Loaded<Category>> {
  "use cache";
  cacheTag("categories", `category:${slug}`);
  const result = await request<Category>(slugPath("/categories", slug));
  if (result.status === "unavailable") cacheLife("seconds");
  else cacheLife("minutes");
  return result;
}

export async function getBrands(): Promise<Loaded<Brand[]>> {
  "use cache";
  cacheTag("brands");
  const result = await request<Brand[]>("/brands");
  if (result.status === "unavailable") cacheLife("seconds");
  else cacheLife("minutes");
  return result;
}

export async function getBrand(slug: string): Promise<Loaded<Brand>> {
  "use cache";
  cacheTag("brands", `brand:${slug}`);
  const result = await request<Brand>(slugPath("/brands", slug));
  if (result.status === "unavailable") cacheLife("seconds");
  else cacheLife("minutes");
  return result;
}

export async function getArticles(query: ArticleQuery = {}): Promise<Loaded<Paginated<ArticleCard>>> {
  "use cache";
  cacheTag("articles");
  const result = await request<Paginated<ArticleCard>>(`/articles${queryString(query)}`, { paginated: true });
  if (result.status === "unavailable") cacheLife("seconds");
  else cacheLife("minutes");
  return result;
}

export async function getArticle(slug: string): Promise<Loaded<RelatedArticle>> {
  "use cache";
  cacheTag("articles", `article:${slug}`);
  const result = await request<RelatedArticle>(slugPath("/articles", slug), { withRelated: true });
  if (result.status === "unavailable") cacheLife("seconds");
  else cacheLife("minutes");
  return result;
}

export async function getCollections(page = 1): Promise<Loaded<Paginated<CollectionCard>>> {
  "use cache";
  cacheTag("collections");
  const result = await request<Paginated<CollectionCard>>(`/collections${queryString({ page })}`, { paginated: true });
  if (result.status === "unavailable") cacheLife("seconds");
  else cacheLife("minutes");
  return result;
}

export async function getCollection(slug: string): Promise<Loaded<RelatedCollection>> {
  "use cache";
  cacheTag("collections", `collection:${slug}`);
  const result = await request<RelatedCollection>(slugPath("/collections", slug), { withRelated: true });
  if (result.status === "unavailable") cacheLife("seconds");
  else cacheLife("minutes");
  return result;
}

export async function getSitemap(): Promise<Loaded<SitemapData>> {
  "use cache";
  cacheTag("products", "articles", "collections", "categories", "brands");
  const result = await request<SitemapData>("/sitemap");
  if (result.status === "unavailable") cacheLife("seconds");
  else cacheLife("hours");
  return result;
}
