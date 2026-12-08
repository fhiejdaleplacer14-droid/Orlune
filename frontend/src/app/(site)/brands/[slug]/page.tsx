import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductListing, ProductListingSkeleton } from "@/components/product/product-listing";
import { PageContainer, PageHeader } from "@/components/site/page-header";
import { Unavailable } from "@/components/site/unavailable";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Skeleton } from "@/components/ui/skeleton";
import { getBrand } from "@/lib/api/public";
import { parsePage } from "@/lib/search-params";
import { pageMetadata } from "@/lib/metadata";

type Props = PageProps<"/brands/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await getBrand(slug);
  if (result.status !== "ok") return { title: result.status === "not_found" ? "Brand not found" : "Brand" };

  const brand = result.data;
  return pageMetadata({
    title: brand.name,
    description: brand.description || `Products from ${brand.name} recommended by ORLUNE.`,
    path: `/brands/${slug}`,
  });
}

export default function BrandPage({ params, searchParams }: Props) {
  return (
    <PageContainer>
      <Suspense fallback={<HeaderSkeleton />}>
        <Brand params={params} searchParams={searchParams} />
      </Suspense>
    </PageContainer>
  );
}

async function Brand({ params, searchParams }: Pick<Props, "params" | "searchParams">) {
  const { slug } = await params;
  const page = parsePage(await searchParams);
  const result = await getBrand(slug);

  if (result.status === "not_found") notFound();
  if (result.status === "unavailable") return <Unavailable what="This brand" />;

  const brand = result.data;
  return (
    <>
      <Breadcrumbs items={[{ label: "Brands", href: "/brands" }, { label: brand.name }]} />
      <div className="mt-6">
        <PageHeader eyebrow="Brand" title={brand.name} description={brand.description} />
      </div>
      <Suspense key={page ?? 1} fallback={<ProductListingSkeleton />}>
        <ProductListing query={{ brand: slug, page }} path={`/brands/${slug}`} context={{ source: "brand" }} linkParams={{}} />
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
