"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useTransition } from "react";
import type { ProductQuery } from "@/lib/api/public";
import { exploreHref } from "@/lib/search-params";

export interface FilterOption {
  label: string;
  value: string;
}

const selectClass =
  "h-10 w-full appearance-none rounded-full border border-line bg-white px-4 text-sm focus:border-olive focus:outline-none focus-visible:ring-2 focus-visible:ring-olive/30";

/**
 * Filters live in the URL. Without JavaScript this is a normal GET form;
 * with it, changes navigate immediately and keep the URL tidy.
 */
export function ExploreFilters({ query, categories, brands }: {
  query: ProductQuery;
  categories: FilterOption[];
  brands: FilterOption[];
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();

  const apply = () => {
    if (!formRef.current) return;
    const href = exploreHref(new FormData(formRef.current));
    startTransition(() => router.push(href, { scroll: false }));
  };

  return (
    <form
      ref={formRef}
      action="/explore"
      role="search"
      aria-label="Filter products"
      aria-busy={pending}
      onSubmit={(event) => {
        event.preventDefault();
        apply();
      }}
      className="grid grid-cols-2 gap-3 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]"
    >
      <div className="relative col-span-2 md:col-span-1">
        <label htmlFor="explore-q" className="sr-only">
          Search pieces
        </label>
        <input
          id="explore-q"
          name="q"
          type="search"
          defaultValue={query.q ?? ""}
          placeholder="Search pieces"
          maxLength={100}
          className="h-10 w-full rounded-full border border-line bg-white pr-24 pl-10 text-sm placeholder:text-muted focus:border-olive focus:outline-none focus-visible:ring-2 focus-visible:ring-olive/30"
        />
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
        <button
          type="submit"
          className="absolute top-1 right-1 h-8 rounded-full bg-charcoal px-4 text-xs text-ivory hover:bg-charcoal/90"
        >
          Search
        </button>
      </div>

      <Select name="category" label="Category" value={query.category} all="All categories" options={categories} onChange={apply} />
      <Select name="brand" label="Brand" value={query.brand} all="All brands" options={brands} onChange={apply} />
      <Select
        name="sort"
        label="Sort by"
        value={query.sort}
        all={query.q ? "Best match" : "Newest"}
        options={[
          ...(query.q ? [{ label: "Newest", value: "newest" }] : []),
          { label: "Top rated", value: "top_rated" },
          { label: "Most popular", value: "popular" },
        ]}
        onChange={apply}
        className="col-span-2 md:col-span-1"
      />
    </form>
  );
}

function Select({ name, label, value, all, options, onChange, className = "" }: {
  name: string;
  label: string;
  value?: string;
  all: string;
  options: FilterOption[];
  onChange: () => void;
  className?: string;
}) {
  const id = `explore-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <select id={id} name={name} defaultValue={value ?? ""} onChange={onChange} className={selectClass}>
        <option value="">{all}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
