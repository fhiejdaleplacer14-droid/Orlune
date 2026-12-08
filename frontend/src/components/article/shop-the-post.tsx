import Link from "next/link";
import { OfferLink } from "@/components/product/buy-buttons";
import { CloudinaryImage } from "@/components/ui/cloudinary-image";
import type { Article } from "@/types/public";

/**
 * The article's picks near the top, each with its store button, so readers who
 * already know what they want don't have to scroll to the end.
 */
export function ShopThePost({ article }: { article: Article }) {
  const picks = article.products;
  if (picks.length === 0) return null;

  return (
    <section aria-labelledby="shop-the-post" className="mb-12 rounded-md border border-line bg-white p-5 sm:p-6">
      <h2 id="shop-the-post" className="text-xs font-medium tracking-[0.2em] uppercase">
        Shop this post
      </h2>
      <ul className="mt-4 divide-y divide-line">
        {picks.map((product) => (
          <li key={product.slug} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
            <div className="relative size-16 shrink-0 overflow-hidden rounded bg-beige">
              {product.image && <CloudinaryImage media={{ ...product.image, alt: "" }} aspect="1:1" sizes="64px" />}
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
              <div className="min-w-0 flex-1">
                {product.note && <p className="text-xs text-olive">{product.note}</p>}
                <Link href={`/products/${product.slug}`} className="block truncate font-serif text-lg hover:underline">
                  {product.name}
                </Link>
              </div>
              {product.offer && (
                <OfferLink
                  offer={product.offer}
                  context={{ source: "article", article: article.slug }}
                  size="sm"
                  className="self-start sm:self-auto sm:shrink-0"
                />
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
