import Link from "next/link";
import { CloudinaryImage } from "@/components/ui/cloudinary-image";
import { Rating, TOP_RATED_FROM } from "@/components/ui/rating";
import type { ProductCard as ProductCardData } from "@/types/public";
import { OfferLink, type ClickContext } from "./buy-buttons";

export const PRODUCT_CARD_SIZES = "(min-width: 1024px) 270px, (min-width: 640px) 45vw, 50vw";

export function ProductCard({ product, context, note, priority = false }: {
  product: ProductCardData;
  /** Where the card is shown, for click counting. Without it the card has no store button. */
  context?: ClickContext;
  /** An editor's note, e.g. "Best overall", shown on article picks. */
  note?: string | null;
  priority?: boolean;
}) {
  // An editor's note wins; otherwise the highest scores get a badge of their own.
  const badge = note || (product.rating !== null && product.rating >= TOP_RATED_FROM ? "Top rated" : null);

  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-beige">
        {product.image && (
          <CloudinaryImage
            media={product.image}
            aspect="4:5"
            sizes={PRODUCT_CARD_SIZES}
            priority={priority}
            className="transition-transform duration-200 group-hover:scale-[1.02] motion-reduce:transition-none"
          />
        )}
        {badge && (
          <span className="absolute top-3 left-3 rounded-full bg-ivory/95 px-3 py-1 text-xs font-medium">{badge}</span>
        )}
      </div>
      <div className="mt-4 flex flex-1 flex-col">
        {product.brand && <p className="text-xs tracking-[0.15em] text-muted uppercase">{product.brand.name}</p>}
        <h3 className="mt-1 font-serif text-xl leading-snug">
          <Link href={`/products/${product.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-muted">{product.short_description}</p>
        <div className="mt-2">
          <Rating value={product.rating} />
        </div>
        {context && product.offer && (
          // Sits above the card's stretched link, so both stay clickable.
          <div className="relative z-10 mt-auto pt-4">
            <OfferLink offer={product.offer} context={context} size="sm" variant="secondary" className="w-full" />
          </div>
        )}
      </div>
      {/* Focus ring for the stretched link, drawn on the card. */}
      <span aria-hidden className="pointer-events-none absolute -inset-2 rounded-lg ring-olive group-has-[h3_a:focus-visible]:ring-2" />
    </article>
  );
}

/** Short affiliate note shown once under any group of store buttons. */
export function AffiliateNote() {
  return (
    <p className="mt-8 text-xs text-muted">
      “Check on” buttons are affiliate links: we may earn a commission at no cost to you.{" "}
      <Link href="/affiliate-disclosure" className="underline underline-offset-2 hover:text-charcoal">
        How we earn
      </Link>
    </p>
  );
}

export function ProductGrid({ products, context, priorityCount = 0 }: {
  products: ProductCardData[];
  context?: ClickContext;
  priorityCount?: number;
}) {
  return (
    <>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
        {products.map((product, index) => (
          <li key={product.slug}>
            <ProductCard product={product} context={context} priority={index < priorityCount} />
          </li>
        ))}
      </ul>
      {context && products.some((product) => product.offer) && <AffiliateNote />}
    </>
  );
}
