import Link from "next/link";
import { OfferLink } from "@/components/product/buy-buttons";
import { AffiliateNote } from "@/components/product/product-card";
import { CloudinaryImage } from "@/components/ui/cloudinary-image";
import { Rating } from "@/components/ui/rating";
import type { Article } from "@/types/public";

/**
 * Side-by-side summary of an article's picks, in the editor's order: what each is best for,
 * ORLUNE's rating and where to buy. A real table, so it reads well with a screen reader.
 */
export function ComparisonTable({ article }: { article: Article }) {
  const picks = article.products;

  return (
    <section aria-labelledby="compare" className="mt-14">
      <h2 id="compare" className="font-serif text-3xl">
        Compare our picks
      </h2>
      <div className="mt-6 overflow-x-auto rounded-md border border-line bg-white">
        <table className="w-full min-w-[40rem] text-left text-sm">
          <thead className="border-b border-line bg-beige/60 text-xs tracking-[0.12em] whitespace-nowrap text-muted uppercase">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">
                Product
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Best for
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Rating
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                <span className="sr-only">Where to buy</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {picks.map((product) => (
              <tr key={product.slug}>
                <th scope="row" className="min-w-52 px-4 py-3 font-normal">
                  <div className="flex items-center gap-3">
                    <div className="relative size-14 shrink-0 overflow-hidden rounded bg-beige">
                      {product.image && <CloudinaryImage media={{ ...product.image, alt: "" }} aspect="1:1" sizes="56px" />}
                    </div>
                    <div className="min-w-0">
                      {product.brand && <p className="text-[11px] tracking-[0.15em] text-muted uppercase">{product.brand.name}</p>}
                      <Link href={`/products/${product.slug}`} className="font-serif text-base leading-snug hover:underline">
                        {product.name}
                      </Link>
                    </div>
                  </div>
                </th>
                <td className="min-w-28 px-4 py-3">{product.note ?? <span className="text-muted">–</span>}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  {product.rating !== null ? <Rating value={product.rating} /> : <span className="text-muted">Not rated</span>}
                </td>
                <td className="px-4 py-3 text-right">
                  {product.offer ? (
                    <OfferLink offer={product.offer} context={{ source: "article", article: article.slug }} size="sm" className="whitespace-nowrap" />
                  ) : (
                    <Link href={`/products/${product.slug}`} className="text-sm underline underline-offset-2 hover:text-olive">
                      Details
                    </Link>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {picks.some((product) => product.offer) && <AffiliateNote />}
    </section>
  );
}
