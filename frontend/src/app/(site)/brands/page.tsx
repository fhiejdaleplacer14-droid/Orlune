import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageContainer, PageHeader } from "@/components/site/page-header";
import { Unavailable } from "@/components/site/unavailable";
import { CloudinaryImage } from "@/components/ui/cloudinary-image";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { getBrands } from "@/lib/api/public";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Brands",
  description: "The fashion labels behind the pieces ORLUNE recommends.",
  path: "/brands",
});

export default function BrandsPage() {
  return (
    <PageContainer>
      <PageHeader eyebrow="Brands" title="The labels we recommend" description="Every brand with pieces in our edit." />
      <div className="mt-12">
        <Suspense fallback={<BrandsSkeleton />}>
          <BrandList />
        </Suspense>
      </div>
    </PageContainer>
  );
}

async function BrandList() {
  const result = await getBrands();
  if (result.status !== "ok") return <Unavailable what="Brands" />;
  if (result.data.length === 0) return <EmptyState title="No brands yet" />;

  return (
    <ul className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-3">
      {result.data.map((brand) => (
        <li key={brand.slug} className="group relative border-b border-line py-6 sm:pr-8">
          <div className="flex items-center gap-4">
            {brand.logo && (
              <div className="relative size-12 shrink-0 overflow-hidden rounded-full bg-white">
                <CloudinaryImage media={brand.logo} aspect="1:1" sizes="48px" className="object-contain" />
              </div>
            )}
            <div>
              <h2 className="font-serif text-2xl">
                <Link href={`/brands/${brand.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
                  {brand.name}
                </Link>
              </h2>
              <p className="text-xs tracking-[0.15em] text-muted uppercase">
                {brand.products_count === 1 ? "1 piece" : `${brand.products_count} pieces`}
              </p>
            </div>
          </div>
          {brand.description && <p className="mt-3 line-clamp-2 text-sm text-muted">{brand.description}</p>}
          <span aria-hidden className="pointer-events-none absolute inset-0 rounded ring-olive group-has-[a:focus-visible]:ring-2" />
        </li>
      ))}
    </ul>
  );
}

function BrandsSkeleton() {
  return (
    <div role="status" className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      <span className="sr-only">Loading…</span>
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index}>
          <Skeleton className="h-7 w-1/2" />
          <Skeleton className="mt-2 h-3 w-20" />
          <Skeleton className="mt-3 h-4 w-full" />
        </div>
      ))}
    </div>
  );
}
