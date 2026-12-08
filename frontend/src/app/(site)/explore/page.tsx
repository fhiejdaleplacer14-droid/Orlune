import type { Metadata } from "next";
import { Suspense } from "react";
import { ActiveFilters } from "@/components/explore/active-filters";
import { ExploreFilters, type FilterOption } from "@/components/explore/explore-filters";
import { ProductListing, ProductListingSkeleton } from "@/components/product/product-listing";
import { PageContainer, PageHeader } from "@/components/site/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { getBrands, getCategories, queryString } from "@/lib/api/public";
import { parseProductQuery } from "@/lib/search-params";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Shop the edit",
  description: "Every piece ORLUNE recommends, from clothing and shoes to bags and jewelry. Filter by category or brand, or search.",
  path: "/explore",
});

export default function ExplorePage({ searchParams }: PageProps<"/explore">) {
  return (
    <PageContainer>
      <PageHeader
        eyebrow="Shop the edit"
        title="Every piece we recommend"
        description="Search, or narrow things down by category and brand."
      />
      <Suspense fallback={<ExploreSkeleton />}>
        <Explore searchParams={searchParams} />
      </Suspense>
    </PageContainer>
  );
}

async function Explore({ searchParams }: { searchParams: PageProps<"/explore">["searchParams"] }) {
  const query = parseProductQuery(await searchParams);
  const [categories, brands] = await Promise.all([getCategories(), getBrands()]);

  const categoryOptions: FilterOption[] =
    categories.status === "ok" ? categories.data.map((category) => ({ label: category.name, value: category.slug })) : [];
  const brandOptions: FilterOption[] =
    brands.status === "ok" ? brands.data.map((brand) => ({ label: brand.name, value: brand.slug })) : [];

  return (
    <>
      <div className="mt-10">
        {/* Remount on every URL change so back/forward restores the fields. */}
        <ExploreFilters key={queryString(query)} query={query} categories={categoryOptions} brands={brandOptions} />
        <ActiveFilters query={query} categories={categoryOptions} brands={brandOptions} />
      </div>
      <Suspense key={queryString(query)} fallback={<ProductListingSkeleton />}>
        <ProductListing query={query} path="/explore" context={{ source: "explore" }} />
      </Suspense>
    </>
  );
}

function ExploreSkeleton() {
  return (
    <>
      <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <Skeleton className="col-span-2 h-10 rounded-full md:col-span-1" />
        <Skeleton className="h-10 rounded-full" />
        <Skeleton className="h-10 rounded-full" />
        <Skeleton className="col-span-2 h-10 rounded-full md:col-span-1" />
      </div>
      <ProductListingSkeleton />
    </>
  );
}
