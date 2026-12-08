import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { PageMeta } from "@/types/public";

/** Page numbers to show: first, last, and neighbours of the current page, with gaps as null. */
export function pageWindow(current: number, last: number): (number | null)[] {
  const pages = new Set([1, last, current - 1, current, current + 1].filter((page) => page >= 1 && page <= last));
  const sorted = [...pages].sort((a, b) => a - b);
  const result: (number | null)[] = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) result.push(null);
    result.push(page);
  });
  return result;
}

/** Keeps the other filters in the link and drops `page=1`, so page one has a single URL. */
export function pageHref(path: string, params: Record<string, string | undefined>, page: number): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value && key !== "page") search.set(key, value);
  }
  if (page > 1) search.set("page", String(page));
  const text = search.toString();
  return text ? `${path}?${text}` : path;
}

const itemClass = "flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm";

export function Pagination({ meta, path, params = {} }: {
  meta: PageMeta;
  path: string;
  params?: Record<string, string | undefined>;
}) {
  if (meta.last_page <= 1) return null;
  const { current_page: current, last_page: last } = meta;

  return (
    <nav aria-label="Pagination" className="mt-14 flex items-center justify-center gap-1">
      {current > 1 ? (
        <Link href={pageHref(path, params, current - 1)} className={`${itemClass} hover:bg-beige`} rel="prev">
          <ChevronLeft aria-hidden className="size-4" />
          <span className="sr-only sm:not-sr-only sm:ml-1">Previous</span>
        </Link>
      ) : (
        <span className={`${itemClass} text-muted/50`} aria-hidden>
          <ChevronLeft className="size-4" />
        </span>
      )}

      <ol className="flex items-center gap-1">
        {pageWindow(current, last).map((page, index) =>
          page === null ? (
            <li key={`gap-${index}`} className="px-1 text-muted" aria-hidden>
              …
            </li>
          ) : (
            <li key={page}>
              <Link
                href={pageHref(path, params, page)}
                aria-current={page === current ? "page" : undefined}
                aria-label={`Page ${page}`}
                className={`${itemClass} hover:bg-beige aria-[current=page]:bg-charcoal aria-[current=page]:text-ivory`}
              >
                {page}
              </Link>
            </li>
          ),
        )}
      </ol>

      {current < last ? (
        <Link href={pageHref(path, params, current + 1)} className={`${itemClass} hover:bg-beige`} rel="next">
          <span className="sr-only sm:not-sr-only sm:mr-1">Next</span>
          <ChevronRight aria-hidden className="size-4" />
        </Link>
      ) : (
        <span className={`${itemClass} text-muted/50`} aria-hidden>
          <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
}
