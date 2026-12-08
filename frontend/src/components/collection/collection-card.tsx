import Link from "next/link";
import { CloudinaryImage } from "@/components/ui/cloudinary-image";
import type { CollectionCard as CollectionCardData } from "@/types/public";

export function CollectionCard({ collection, sizes = "(min-width: 1024px) 360px, (min-width: 640px) 45vw, 100vw" }: {
  collection: CollectionCardData;
  sizes?: string;
}) {
  return (
    <article className="group relative">
      <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-beige">
        {collection.cover && (
          <CloudinaryImage
            media={collection.cover}
            aspect="4:5"
            sizes={sizes}
            className="transition-transform duration-200 group-hover:scale-[1.02] motion-reduce:transition-none"
          />
        )}
        <div className="absolute inset-x-0 bottom-0 bg-charcoal/55 p-5 text-ivory">
          <h3 className="font-serif text-2xl leading-snug">
            <Link href={`/collections/${collection.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
              {collection.name}
            </Link>
          </h3>
          {collection.products_count !== undefined && (
            <p className="mt-1 text-xs tracking-[0.15em] uppercase opacity-90">
              {collection.products_count === 1 ? "1 piece" : `${collection.products_count} pieces`}
            </p>
          )}
        </div>
      </div>
      {collection.description && <p className="mt-3 line-clamp-2 text-sm text-muted">{collection.description}</p>}
      <span aria-hidden className="pointer-events-none absolute -inset-2 rounded-lg ring-olive group-has-[a:focus-visible]:ring-2" />
    </article>
  );
}

export function CollectionGrid({ collections }: { collections: CollectionCardData[] }) {
  return (
    <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {collections.map((collection) => (
        <li key={collection.slug}>
          <CollectionCard collection={collection} />
        </li>
      ))}
    </ul>
  );
}
