import { Search, X } from "lucide-react";
import Link from "next/link";
import type { ArticleQuery } from "@/lib/api/public";
import { ARTICLE_TYPES, type ArticleType } from "@/types/public";

export function blogHref(query: ArticleQuery): string {
  const search = new URLSearchParams();
  if (query.q) search.set("q", query.q);
  if (query.type) search.set("type", query.type);
  if (query.tag) search.set("tag", query.tag);
  if (query.page && query.page > 1) search.set("page", String(query.page));
  const text = search.toString();
  return text ? `/blog?${text}` : "/blog";
}

const PLURAL: Record<ArticleType, string> = {
  review: "Reviews",
  buying_guide: "Buying guides",
  comparison: "Comparisons",
  recommendation: "Recommendations",
  lifestyle: "Lifestyle",
  tutorial: "Tutorials",
};

/** Type tabs and search. Plain links and a GET form, so they work without JavaScript. */
export function BlogFilters({ query }: { query: ArticleQuery }) {
  const tabs: { label: string; type?: ArticleType }[] = [
    { label: "All" },
    ...ARTICLE_TYPES.map((type) => ({ label: PLURAL[type], type })),
  ];

  return (
    <div className="mt-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
      <nav aria-label="Article types" className="-mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <ul className="flex gap-2">
          {tabs.map((tab) => (
            <li key={tab.label}>
              <Link
                href={blogHref({ q: query.q, tag: query.tag, type: tab.type })}
                scroll={false}
                aria-current={query.type === tab.type ? "page" : undefined}
                className="block rounded-full border border-line bg-white px-4 py-2 text-sm whitespace-nowrap hover:border-charcoal aria-[current=page]:border-charcoal aria-[current=page]:bg-charcoal aria-[current=page]:text-ivory"
              >
                {tab.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <form action="/blog" role="search" className="relative w-full lg:w-72" key={query.q ?? ""}>
        {query.type && <input type="hidden" name="type" value={query.type} />}
        {query.tag && <input type="hidden" name="tag" value={query.tag} />}
        <label htmlFor="blog-q" className="sr-only">
          Search articles
        </label>
        <input
          id="blog-q"
          name="q"
          type="search"
          defaultValue={query.q ?? ""}
          placeholder="Search articles"
          maxLength={100}
          className="h-10 w-full rounded-full border border-line bg-white pr-4 pl-10 text-sm placeholder:text-muted focus:border-olive focus:outline-none focus-visible:ring-2 focus-visible:ring-olive/30"
        />
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
      </form>
    </div>
  );
}

export function ActiveArticleFilters({ query }: { query: ArticleQuery }) {
  const chips = [
    query.q && { label: `“${query.q}”`, href: blogHref({ ...query, q: undefined, page: undefined }) },
    query.tag && { label: `Tag: ${query.tag.replace(/-/g, " ")}`, href: blogHref({ ...query, tag: undefined, page: undefined }) },
  ].filter((chip): chip is { label: string; href: string } => Boolean(chip));
  if (chips.length === 0) return null;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <Link key={chip.label} href={chip.href} scroll={false} className="inline-flex items-center gap-1.5 rounded-full bg-beige px-3 py-1.5 text-xs hover:bg-line">
          {chip.label}
          <X aria-hidden className="size-3" />
          <span className="sr-only">(remove filter)</span>
        </Link>
      ))}
    </div>
  );
}

