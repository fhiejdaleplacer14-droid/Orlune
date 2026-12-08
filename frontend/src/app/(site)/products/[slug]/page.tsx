import { Check, Minus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArticleGrid } from "@/components/article/article-card";
import { BuyButtons, StickyBuyBar } from "@/components/product/buy-buttons";
import { ProductGrid } from "@/components/product/product-card";
import { ProductGallery } from "@/components/product/product-gallery";
import { Unavailable } from "@/components/site/unavailable";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs, type Crumb } from "@/components/ui/breadcrumbs";
import { PlainText } from "@/components/ui/prose";
import { Rating } from "@/components/ui/rating";
import { Skeleton } from "@/components/ui/skeleton";
import { siteConfig } from "@/config/site";
import { getProduct, getSettings } from "@/lib/api/public";
import { productSchema } from "@/lib/structured-data";
import type { Product } from "@/types/public";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const result = await getProduct(slug);
  if (result.status !== "ok") return { title: result.status === "not_found" ? "Product not found" : "Product" };

  const product = result.data.data;
  return pageMetadata({
    title: product.seo.title,
    description: product.seo.description || product.short_description,
    path: `/products/${slug}`,
    image: product.images[0] ?? product.image,
  });
}

export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductDetail params={params} />
    </Suspense>
  );
}

async function ProductDetail({ params }: { params: PageProps<"/products/[slug]">["params"] }) {
  const { slug } = await params;
  const [result, settings] = await Promise.all([getProduct(slug), getSettings()]);

  if (result.status === "not_found") notFound();
  if (result.status === "unavailable") return <Unavailable what="This product" />;

  const { data: product, related } = result.data;
  const amazonDisclosure =
    (settings.status === "ok" && settings.data.amazon_associates_disclosure) || siteConfig.amazonDisclosureFallback;

  const crumbs: Crumb[] = [{ label: "Explore", href: "/explore" }];
  if (product.category) crumbs.push({ label: product.category.name, href: `/categories/${product.category.slug}` });
  crumbs.push({ label: product.name });

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pt-8 pb-16 sm:px-8 lg:pb-0">
      <JsonLd data={productSchema(product, siteConfig.url)} />
      <Breadcrumbs items={crumbs} />

      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
        <ProductGallery images={product.images.length > 0 ? product.images : product.image ? [product.image] : []} name={product.name} />

        <div className="lg:pt-4">
          {product.brand && (
            <Link
              href={`/brands/${product.brand.slug}`}
              className="text-xs tracking-[0.2em] text-muted uppercase hover:text-charcoal"
            >
              {product.brand.name}
            </Link>
          )}
          <h1 className="mt-2 font-serif text-4xl leading-tight sm:text-5xl">{product.name}</h1>
          <p className="mt-4 text-lg leading-relaxed text-muted">{product.short_description}</p>

          <QuickVerdict product={product} />

          <div className="mt-8">
            <BuyButtons offers={product.offers} context={{ source: "product" }} disclosure={amazonDisclosure} />
          </div>

          {product.category && (
            <p className="mt-8 text-sm text-muted">
              Filed under{" "}
              <Link href={`/categories/${product.category.slug}`} className="text-charcoal underline underline-offset-2">
                {product.category.name}
              </Link>
            </p>
          )}
        </div>
      </div>

      <ProductBody product={product} />

      {related.products.length > 0 && (
        <section aria-labelledby="related-products" className="mt-24 border-t border-line pt-12">
          <h2 id="related-products" className="font-serif text-3xl">
            {product.category ? `More in ${product.category.name}` : "You may also like"}
          </h2>
          <div className="mt-8">
            <ProductGrid products={related.products} context={{ source: "product" }} />
          </div>
        </section>
      )}

      {product.offer && <StickyBuyBar offer={product.offer} name={product.name} />}

      {related.articles.length > 0 && (
        <section aria-labelledby="related-articles" className="mt-20 border-t border-line pt-12">
          <h2 id="related-articles" className="font-serif text-3xl">
            Styled in the journal
          </h2>
          <div className="mt-8">
            <ArticleGrid articles={related.articles} />
          </div>
        </section>
      )}
    </div>
  );
}

/** The short answer before the details: our score, the main reasons, and a jump to the full review. */
function QuickVerdict({ product }: { product: Product }) {
  const reasons = product.pros.slice(0, 3);
  if (product.rating === null && reasons.length === 0) return null;

  return (
    <section aria-labelledby="verdict" className="mt-6 rounded-md border border-line bg-white p-5">
      <h2 id="verdict" className="text-xs font-medium tracking-[0.2em] uppercase">
        Quick verdict
      </h2>
      {product.rating !== null && (
        <div className="mt-3">
          <Rating value={product.rating} size="lg" />
        </div>
      )}
      {reasons.length > 0 && (
        <ul className="mt-4 space-y-2 text-sm">
          {reasons.map((reason) => (
            <li key={reason} className="flex gap-2.5">
              <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-olive" />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      )}
      {product.editorial_review && (
        <a href="#review" className="mt-4 inline-block text-sm underline underline-offset-2 hover:text-olive">
          Read our full review
        </a>
      )}
    </section>
  );
}

function ProductBody({ product }: { product: Product }) {
  const hasProsCons = product.pros.length > 0 || product.cons.length > 0;

  return (
    <div className="mt-20 grid gap-14 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-20">
      <div className="space-y-14">
        <section aria-labelledby="about">
          <h2 id="about" className="font-serif text-3xl">
            About this product
          </h2>
          <PlainText text={product.description} className="mt-5" />
        </section>

        {product.editorial_review && (
          <section aria-labelledby="review">
            <h2 id="review" className="font-serif text-3xl">
              Our review
            </h2>
            <PlainText text={product.editorial_review} className="mt-5" />
          </section>
        )}

        {hasProsCons && (
          <section aria-label="Pros and cons" className="grid gap-8 rounded-md bg-beige p-6 sm:grid-cols-2 sm:p-8">
            <ListBlock title="What we like" items={product.pros} icon="pro" />
            <ListBlock title="Worth knowing" items={product.cons} icon="con" />
          </section>
        )}
      </div>

      {product.specifications.length > 0 && (
        <section aria-labelledby="specs" className="lg:pt-2">
          <h2 id="specs" className="text-xs font-medium tracking-[0.2em] uppercase">
            Specifications
          </h2>
          <dl className="mt-4 divide-y divide-line border-y border-line text-sm">
            {product.specifications.map((spec) => (
              <div key={spec.label} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-4 py-3">
                <dt className="text-muted">{spec.label}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}

function ListBlock({ title, items, icon }: { title: string; items: string[]; icon: "pro" | "con" }) {
  if (items.length === 0) return null;
  const Icon = icon === "pro" ? Check : Minus;
  return (
    <div>
      <h3 className="font-serif text-xl">{title}</h3>
      <ul className="mt-3 space-y-2.5 text-sm">
        {items.map((item) => (
          <li key={item} className="flex gap-2.5">
            <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-olive" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div role="status" className="mx-auto w-full max-w-6xl px-5 pt-8 sm:px-8">
      <span className="sr-only">Loading product…</span>
      <Skeleton className="h-3 w-48" />
      <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <Skeleton className="aspect-[4/5] w-full rounded-md" />
        <div className="lg:pt-4">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-3 h-12 w-4/5" />
          <Skeleton className="mt-4 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-3/4" />
          <Skeleton className="mt-10 h-12 w-full rounded-full" />
        </div>
      </div>
    </div>
  );
}
