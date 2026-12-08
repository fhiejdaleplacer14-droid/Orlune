import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageContainer, PageHeader } from "@/components/site/page-header";
import { Unavailable } from "@/components/site/unavailable";
import { CloudinaryImage } from "@/components/ui/cloudinary-image";
import { EmptyState } from "@/components/ui/empty-state";
import { CardGridSkeleton } from "@/components/ui/skeleton";
import { getCategories } from "@/lib/api/public";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Categories",
  description: "Shop ORLUNE's fashion picks by category: clothing, shoes, bags, jewelry and accessories.",
  path: "/categories",
});

export default function CategoriesPage() {
  return (
    <PageContainer>
      <PageHeader eyebrow="Categories" title="Browse by category" description="Clothing, shoes, bags, jewelry and accessories, each chosen to wear well together." />
      <div className="mt-12">
        <Suspense fallback={<CardGridSkeleton count={6} aspect="aspect-[4/3]" />}>
          <CategoryList />
        </Suspense>
      </div>
    </PageContainer>
  );
}

async function CategoryList() {
  const result = await getCategories();
  if (result.status !== "ok") return <Unavailable what="Categories" />;
  if (result.data.length === 0) return <EmptyState title="No categories yet" />;

  return (
    <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {result.data.map((category) => (
        <li key={category.slug} className="group relative">
          <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-beige">
            {category.image && (
              <CloudinaryImage
                media={category.image}
                aspect="4:3"
                sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 100vw"
                className="transition-transform duration-200 group-hover:scale-[1.02] motion-reduce:transition-none"
              />
            )}
          </div>
          <h2 className="mt-4 font-serif text-2xl">
            <Link href={`/categories/${category.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
              {category.name}
            </Link>
          </h2>
          <p className="mt-1 text-xs tracking-[0.15em] text-muted uppercase">
            {category.products_count === 1 ? "1 piece" : `${category.products_count} pieces`}
          </p>
          {category.description && <p className="mt-2 line-clamp-2 text-sm text-muted">{category.description}</p>}
          <span aria-hidden className="pointer-events-none absolute -inset-2 rounded-lg ring-olive group-has-[a:focus-visible]:ring-2" />
        </li>
      ))}
    </ul>
  );
}
