import { Unavailable } from "@/components/site/unavailable";
import { EmptyState } from "@/components/ui/empty-state";
import { pageHref, Pagination } from "@/components/ui/pagination";
import { CardGridSkeleton, Skeleton } from "@/components/ui/skeleton";
import { getProducts, type ProductQuery } from "@/lib/api/public";
import { toLinkParams } from "@/lib/search-params";
import type { ClickContext } from "./buy-buttons";
import { ProductGrid } from "./product-card";

/**
 * A page of products for a query, with count, pagination and every state:
 * unavailable, empty, filtered-to-nothing, and a page past the end.
 */
export async function ProductListing({ query, path, context, linkParams, emptyMessage = "New recommendations are on the way." }: {
  query: ProductQuery;
  /** Where the listing is shown, for click counting on its store buttons. */
  context: ClickContext;
  /** Page URL, for pagination links. */
  path: string;
  /** Filters to keep in pagination links (defaults to the whole query). */
  linkParams?: Record<string, string | undefined>;
  emptyMessage?: string;
}) {
  const result = await getProducts(query);
  if (result.status !== "ok") return <Unavailable what="These products" />;

  const params = linkParams ?? toLinkParams(query);
  const { data: products, meta } = result.data;

  if (products.length === 0 && meta.total > 0) {
    return (
      <EmptyState
        title={`There is no page ${meta.current_page}`}
        message={`These results have ${meta.last_page === 1 ? "1 page" : `${meta.last_page} pages`}.`}
        action={{ label: "Back to page 1", href: pageHref(path, params, 1) }}
      />
    );
  }

  if (products.length === 0) {
    const searched = Boolean(query.q || (path === "/explore" && (query.category || query.brand)));
    return searched ? (
      <EmptyState
        title="Nothing matches those filters"
        message="Try a different search, or remove a filter."
        action={{ label: "Clear filters", href: path }}
      />
    ) : (
      <EmptyState title="Nothing here yet" message={emptyMessage} />
    );
  }

  return (
    <section aria-labelledby="products-heading" className="mt-8">
      {/* Product cards use h3, so the list needs an h2 above them. */}
      <h2 id="products-heading" className="sr-only">
        Products
      </h2>
      <p className="mb-6 text-sm text-muted" aria-live="polite">
        {meta.total === 1 ? "1 piece" : `${meta.total} pieces`}
        {meta.last_page > 1 && ` · page ${meta.current_page} of ${meta.last_page}`}
      </p>
      <ProductGrid products={products} context={context} priorityCount={4} />
      <Pagination meta={meta} path={path} params={params} />
    </section>
  );
}

export function ProductListingSkeleton() {
  return (
    <div className="mt-8">
      <Skeleton className="mb-6 h-4 w-24" />
      <CardGridSkeleton />
    </div>
  );
}
