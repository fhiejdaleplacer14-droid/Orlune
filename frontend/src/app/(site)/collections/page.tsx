import type { Metadata } from "next";
import { Suspense } from "react";
import { CollectionGrid } from "@/components/collection/collection-card";
import { PageContainer, PageHeader } from "@/components/site/page-header";
import { Unavailable } from "@/components/site/unavailable";
import { EmptyState } from "@/components/ui/empty-state";
import { pageHref, Pagination } from "@/components/ui/pagination";
import { CardGridSkeleton } from "@/components/ui/skeleton";
import { getCollections } from "@/lib/api/public";
import { parsePage } from "@/lib/search-params";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Collections",
  description: "Curated fashion edits: small sets of pieces ORLUNE chose to wear together.",
  path: "/collections",
});

export default function CollectionsPage({ searchParams }: PageProps<"/collections">) {
  return (
    <PageContainer>
      <PageHeader eyebrow="Collections" title="Curated edits" description="Small, considered sets of pieces chosen to wear together." />
      <div className="mt-12">
        <Suspense fallback={<CardGridSkeleton count={6} />}>
          <CollectionList searchParams={searchParams} />
        </Suspense>
      </div>
    </PageContainer>
  );
}

async function CollectionList({ searchParams }: Pick<PageProps<"/collections">, "searchParams">) {
  const page = parsePage(await searchParams);
  const result = await getCollections(page);
  if (result.status !== "ok") return <Unavailable what="Collections" />;

  const { data: collections, meta } = result.data;
  if (collections.length === 0 && meta.total > 0) {
    return <EmptyState title={`There is no page ${meta.current_page}`} action={{ label: "Back to page 1", href: pageHref("/collections", {}, 1) }} />;
  }
  if (collections.length === 0) return <EmptyState title="No collections yet" message="New edits are on the way." />;

  return (
    <>
      <CollectionGrid collections={collections} />
      <Pagination meta={meta} path="/collections" />
    </>
  );
}
