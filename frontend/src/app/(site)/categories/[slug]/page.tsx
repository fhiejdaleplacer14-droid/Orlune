import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductListing, ProductListingSkeleton } from "@/components/product/product-listing";
import { PageContainer, PageHeader } from "@/components/site/page-header";
import { Unavailable } from "@/components/site/unavailable";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategory } from "@/lib/api/public";
import { parsePage } from "@/lib/search-params";
import { pageMetadata } from "@/lib/metadata";

type Props = PageProps<"/categories/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await getCategory(slug);
  if (result.status !== "ok") return { title: result.status === "not_found" ? "Category not found" : "Category" };

  const category = result.data;
  return pageMetadata({
    title: category.seo.title,
    description:
      category.seo.description || category.description || `The best-rated ${category.name.toLowerCase()} picked by ORLUNE.`,
    path: `/categories/${slug}`,
    image: category.image,
  });
}

export default function CategoryPage({ params, searchParams }: Props) {
  return (
    <PageContainer>
      <Suspense fallback={<HeaderSkeleton />}>
        <Category params={params} searchParams={searchParams} />
      </Suspense>
    </PageContainer>
  );
}

async function Category({ params, searchParams }: Pick<Props, "params" | "searchParams">) {
  const { slug } = await params;
  const page = parsePage(await searchParams);
  const result = await getCategory(slug);

  if (result.status === "not_found") notFound();
  if (result.status === "unavailable") return <Unavailable what="This category" />;

  const category = result.data;
  return (
    <>
      <Breadcrumbs items={[{ label: "Categories", href: "/categories" }, { label: category.name }]} />
      <div className="mt-6">
        <PageHeader eyebrow="Category" title={category.name} description={category.description} />
      </div>
      {/* Best-rated first, so a category opens on the pieces we rate highest. */}
      <Suspense key={page ?? 1} fallback={<ProductListingSkeleton />}>
        <ProductListing query={{ category: slug, page, sort: "top_rated" }} path={`/categories/${slug}`} context={{ source: "category" }} linkParams={{}} />
      </Suspense>
    </>
  );
}

function HeaderSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading…</span>
      <Skeleton className="h-3 w-32" />
      <Skeleton className="mt-8 h-12 w-2/3 max-w-md" />
      <Skeleton className="mt-4 h-4 w-full max-w-xl" />
      <ProductListingSkeleton />
    </div>
  );
}
