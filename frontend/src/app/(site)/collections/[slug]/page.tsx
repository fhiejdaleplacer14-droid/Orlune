import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CollectionGrid } from "@/components/collection/collection-card";
import { ProductGrid } from "@/components/product/product-card";
import { JsonLd } from "@/components/seo/json-ld";
import { PageContainer } from "@/components/site/page-header";
import { Unavailable } from "@/components/site/unavailable";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { CloudinaryImage } from "@/components/ui/cloudinary-image";
import { EmptyState } from "@/components/ui/empty-state";
import { CardGridSkeleton, Skeleton } from "@/components/ui/skeleton";
import { siteConfig } from "@/config/site";
import { getCollection } from "@/lib/api/public";
import { itemListSchema } from "@/lib/structured-data";
import { pageMetadata } from "@/lib/metadata";

type Props = PageProps<"/collections/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await getCollection(slug);
  if (result.status !== "ok") return { title: result.status === "not_found" ? "Collection not found" : "Collection" };

  const collection = result.data.data;
  return pageMetadata({
    title: collection.seo.title,
    description:
      collection.seo.description || collection.description || `${collection.name}: a curated fashion edit from ORLUNE.`,
    path: `/collections/${slug}`,
    image: collection.cover,
  });
}

export default function CollectionPage({ params }: Props) {
  return (
    <PageContainer className="sm:pt-10">
      <Suspense fallback={<CollectionSkeleton />}>
        <CollectionDetail params={params} />
      </Suspense>
    </PageContainer>
  );
}

async function CollectionDetail({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const result = await getCollection(slug);

  if (result.status === "not_found") notFound();
  if (result.status === "unavailable") return <Unavailable what="This collection" />;

  const { data: collection, related } = result.data;
  return (
    <>
      {collection.products.length > 0 && <JsonLd data={itemListSchema(collection.products, siteConfig.url)} />}
      <Breadcrumbs items={[{ label: "Collections", href: "/collections" }, { label: collection.name }]} />

      <header className="mt-6 grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-14">
        <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-beige md:aspect-[4/5]">
          {collection.cover && (
            <CloudinaryImage media={collection.cover} aspect="4:5" sizes="(min-width: 768px) 540px, 100vw" priority />
          )}
        </div>
        <div>
          <p className="text-xs font-medium tracking-[0.2em] text-olive uppercase">Collection</p>
          <h1 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">{collection.name}</h1>
          {collection.description && <p className="mt-4 text-lg leading-relaxed text-muted">{collection.description}</p>}
          <p className="mt-6 text-xs tracking-[0.15em] text-muted uppercase">
            {collection.products.length === 1 ? "1 piece" : `${collection.products.length} pieces`}
          </p>
        </div>
      </header>

      <section aria-labelledby="collection-products-heading" className="mt-16">
        <h2 id="collection-products-heading" className="sr-only">
          Pieces in this collection
        </h2>
        {collection.products.length > 0 ? (
          <ProductGrid products={collection.products} context={{ source: "collection" }} />
        ) : (
          <EmptyState title="This collection is being put together" message="Its products will appear here soon." />
        )}
      </section>

      {related.collections.length > 0 && (
        <section aria-labelledby="more-collections" className="mt-24 border-t border-line pt-12">
          <h2 id="more-collections" className="font-serif text-3xl">
            More collections
          </h2>
          <div className="mt-8">
            <CollectionGrid collections={related.collections} />
          </div>
        </section>
      )}
    </>
  );
}

function CollectionSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading collection…</span>
      <Skeleton className="h-3 w-40" />
      <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-14">
        <Skeleton className="aspect-[4/3] w-full rounded-md md:aspect-[4/5]" />
        <div className="self-center">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-4 h-12 w-3/4" />
          <Skeleton className="mt-4 h-4 w-full" />
        </div>
      </div>
      <div className="mt-16">
        <CardGridSkeleton count={4} />
      </div>
    </div>
  );
}
