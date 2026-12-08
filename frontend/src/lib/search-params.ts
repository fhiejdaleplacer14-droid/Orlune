import type { ArticleQuery, ProductQuery, ProductSort } from "@/lib/api/public";
import { ARTICLE_TYPES, type ArticleType } from "@/types/public";

export type RawSearchParams = Record<string, string | string[] | undefined>;

const SLUG = /^[a-z0-9-]{1,255}$/;
const SORTS: ProductSort[] = ["newest", "popular", "top_rated"];

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function text(value: string | string[] | undefined): string | undefined {
  const trimmed = first(value)?.trim().slice(0, 100);
  return trimmed || undefined;
}

function slug(value: string | string[] | undefined): string | undefined {
  const candidate = first(value);
  return candidate && SLUG.test(candidate) ? candidate : undefined;
}

/** The API pages up to 1000 (backend PaginationRequest). */
const MAX_PAGE = 1000;

function page(value: string | string[] | undefined): number | undefined {
  const number = Number(first(value));
  return Number.isInteger(number) && number > 1 && number <= MAX_PAGE ? number : undefined;
}

/**
 * Reads only the values the API accepts, so a hand-edited URL shows results
 * (ignoring what is wrong) instead of an error.
 */
export function parseProductQuery(params: RawSearchParams): ProductQuery {
  const sort = first(params.sort) as ProductSort | undefined;
  return {
    q: text(params.q),
    category: slug(params.category),
    brand: slug(params.brand),
    sort: sort && SORTS.includes(sort) ? sort : undefined,
    page: page(params.page),
  };
}

export function parseArticleQuery(params: RawSearchParams): ArticleQuery {
  const type = first(params.type) as ArticleType | undefined;
  return {
    q: text(params.q),
    type: type && ARTICLE_TYPES.includes(type) ? type : undefined,
    category: slug(params.category),
    tag: slug(params.tag),
    page: page(params.page),
  };
}

export function parsePage(params: RawSearchParams): number | undefined {
  return page(params.page);
}

/** Query values as strings, for building links that keep the current filters. */
export function toLinkParams(query: object): Record<string, string | undefined> {
  return Object.fromEntries(
    Object.entries(query).map(([key, value]) => [key, value === undefined ? undefined : String(value)]),
  );
}

/** URL of the Explore page for a set of filters: empty values and the page number are dropped. */
export function exploreHref(form: FormData | Record<string, string | undefined>): string {
  const entries = form instanceof FormData ? [...form.entries()] : Object.entries(form);
  const search = new URLSearchParams();
  for (const [key, value] of entries) {
    if (typeof value === "string" && value.trim() !== "" && key !== "page") search.set(key, value.trim());
  }
  const text = search.toString();
  return text ? `/explore?${text}` : "/explore";
}
