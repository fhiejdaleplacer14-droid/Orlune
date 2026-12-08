import { X } from "lucide-react";
import Link from "next/link";
import type { ProductQuery } from "@/lib/api/public";
import { exploreHref } from "@/lib/search-params";
import type { FilterOption } from "./explore-filters";

/** One removable chip per active filter, plus "Clear all". Plain links, so they work everywhere. */
export function ActiveFilters({ query, categories, brands }: {
  query: ProductQuery;
  categories: FilterOption[];
  brands: FilterOption[];
}) {
  const base = { q: query.q, category: query.category, brand: query.brand, sort: query.sort };
  const labelFor = (options: FilterOption[], value: string) => options.find((option) => option.value === value)?.label ?? value;

  const chips = [
    query.q && { key: "q", label: `“${query.q}”` },
    query.category && { key: "category", label: labelFor(categories, query.category) },
    query.brand && { key: "brand", label: labelFor(brands, query.brand) },
  ].filter((chip): chip is { key: keyof typeof base; label: string } => Boolean(chip));

  if (chips.length === 0) return null;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <Link
          key={chip.key}
          href={exploreHref({ ...base, [chip.key]: undefined })}
          scroll={false}
          className="inline-flex items-center gap-1.5 rounded-full bg-beige px-3 py-1.5 text-xs hover:bg-line"
        >
          {chip.label}
          <X aria-hidden className="size-3" />
          <span className="sr-only">(remove filter)</span>
        </Link>
      ))}
      <Link href="/explore" scroll={false} className="px-2 text-xs text-muted underline underline-offset-2 hover:text-charcoal">
        Clear all
      </Link>
    </div>
  );
}
