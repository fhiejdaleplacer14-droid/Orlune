import { ArrowRight, BadgeCheck, ExternalLink, Star } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArticleGrid } from "@/components/article/article-card";
import { FeaturedArticle } from "@/components/article/featured-article";
import { CollectionGrid } from "@/components/collection/collection-card";
import { ProductGrid } from "@/components/product/product-card";
import { JsonLd } from "@/components/seo/json-ld";
import { Unavailable } from "@/components/site/unavailable";
import { CardGridSkeleton, Skeleton } from "@/components/ui/skeleton";
import { siteConfig } from "@/config/site";
import { getCategories, getHome, getSettings } from "@/lib/api/public";
import { organizationSchema, websiteSchema } from "@/lib/structured-data";
import { pageMetadata } from "@/lib/metadata";

const DEFAULT_DESCRIPTION =
  "ORLUNE is an independent fashion and styling journal: outfit ideas, styling guides and honest reviews of the clothing, shoes, bags and jewelry worth owning.";

/** Title and description come from Settings → Search engines, with the built-in text as fallback. */
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const seo = settings.status === "ok" ? settings.data.default_seo : null;
  return pageMetadata({
    title: seo?.title || `${siteConfig.name} · ${siteConfig.tagline}`,
    absoluteTitle: true,
    description: seo?.description || DEFAULT_DESCRIPTION,
    path: "/",
  });
}

/** Promises the About page already makes, repeated where first-time visitors decide whether to trust us. */
const TRUST_POINTS = [
  { icon: Star, text: "Rated by us out of 10, never copied from a store" },
  { icon: BadgeCheck, text: "Same price for you: the store pays any commission" },
  { icon: ExternalLink, text: "Every button goes straight to the store’s own page" },
];

/** Blog-first homepage: the journal leads, the shop follows. */
export default function HomePage() {
  return (
    <>
      <Suspense fallback={null}>
        <SiteSchema />
      </Suspense>
      <Hero />
      <Suspense fallback={<HomeSkeleton />}>
        <HomeSections />
      </Suspense>
    </>
  );
}

async function SiteSchema() {
  const settings = await getSettings();
  const socialLinks = settings.status === "ok" ? settings.data.social_links : {};
  return <JsonLd data={[websiteSchema(siteConfig.url), organizationSchema(siteConfig.url, socialLinks)]} />;
}

function Hero() {
  return (
    <section className="border-b border-line">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-28">
        <p className="text-xs font-medium tracking-[0.25em] text-olive uppercase">A fashion & styling journal</p>
        <h1 className="mt-5 max-w-3xl font-serif text-5xl leading-[1.05] sm:text-7xl">{siteConfig.tagline}</h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
          Outfit ideas you can actually wear, and honest notes on the pieces that make them work. Fewer, better clothes,
          styled well.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/blog" className="rounded-full bg-charcoal px-6 py-3 text-sm text-ivory hover:bg-charcoal/90">
            Read the journal
          </Link>
          <Link href="/explore" className="rounded-full border border-charcoal/20 bg-white px-6 py-3 text-sm hover:border-charcoal">
            Shop the edit
          </Link>
        </div>
        <ul className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-sm text-muted sm:flex-row sm:flex-wrap sm:gap-x-8" aria-label="Why trust ORLUNE">
          {TRUST_POINTS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-2">
              <Icon aria-hidden className="size-4 shrink-0 text-olive" />
              {text}
            </li>
          ))}
          <li>
            <Link href="/about" className="underline underline-offset-2 hover:text-charcoal">
              How we choose
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}

function Section({ id, eyebrow, title, link, children }: {
  id: string;
  eyebrow: string;
  title: string;
  link?: { label: string; href: string };
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="mx-auto mt-24 w-full max-w-6xl px-5 sm:px-8">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.2em] text-olive uppercase">{eyebrow}</p>
          <h2 id={id} className="mt-2 font-serif text-3xl sm:text-4xl">
            {title}
          </h2>
        </div>
        {link && (
          <Link href={link.href} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-charcoal">
            {link.label}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

async function HomeSections() {
  const result = await getHome();
  if (result.status !== "ok") {
    return (
      <div className="mx-auto max-w-6xl px-5">
        <Unavailable what="The latest stories" />
      </div>
    );
  }

  const { latest_articles: articles, collections, trending_products: trending, top_rated_products: topRated = [] } = result.data;
  const [featured, ...moreArticles] = articles;

  return (
    <>
      {featured && (
        <section aria-label="Featured story" className="mx-auto mt-16 w-full max-w-6xl px-5 sm:px-8">
          <FeaturedArticle article={featured} eyebrow="New in the journal" />
        </section>
      )}

      {topRated.length > 0 && (
        <Section id="top-rated" eyebrow="Rated by ORLUNE" title="Top-rated picks" link={{ label: "All top-rated", href: "/explore?sort=top_rated" }}>
          <ProductGrid products={topRated.slice(0, 4)} context={{ source: "home" }} />
        </Section>
      )}

      {moreArticles.length > 0 && (
        <Section id="latest-stories" eyebrow="Journal" title="Latest stories" link={{ label: "All stories", href: "/blog" }}>
          <ArticleGrid articles={moreArticles.slice(0, 3)} />
        </Section>
      )}

      {collections.length > 0 && (
        <Section id="collections" eyebrow="Collections" title="Edits to wear together" link={{ label: "All collections", href: "/collections" }}>
          <CollectionGrid collections={collections.slice(0, 3)} />
        </Section>
      )}

      {trending.length > 0 && (
        <Section id="trending" eyebrow="Shop the edit" title="Pieces readers love" link={{ label: "Shop everything", href: "/explore?sort=popular" }}>
          <ProductGrid products={trending.slice(0, 4)} context={{ source: "home" }} />
        </Section>
      )}

      <Suspense fallback={null}>
        <CategoryStrip />
      </Suspense>
    </>
  );
}

async function CategoryStrip() {
  const categories = await getCategories();
  if (categories.status !== "ok" || categories.data.length === 0) return null;

  return (
    <nav aria-labelledby="shop-by-category" className="mx-auto mt-24 w-full max-w-6xl px-5 sm:px-8">
      <div className="rounded-md bg-beige px-6 py-10 sm:px-10">
        <h2 id="shop-by-category" className="font-serif text-2xl sm:text-3xl">
          Shop by category
        </h2>
        <ul className="mt-6 flex flex-wrap gap-2">
          {categories.data.map((category) => (
            <li key={category.slug}>
              <Link
                href={`/categories/${category.slug}`}
                className="block rounded-full border border-charcoal/15 bg-ivory px-5 py-2.5 text-sm hover:border-charcoal"
              >
                {category.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

function HomeSkeleton() {
  return (
    <div role="status" className="mx-auto mt-16 w-full max-w-6xl px-5 sm:px-8">
      <span className="sr-only">Loading…</span>
      <div className="grid gap-6 md:grid-cols-[1.3fr_1fr] md:gap-12">
        <Skeleton className="aspect-[3/2] w-full rounded-md" />
        <div className="self-center">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="mt-4 h-10 w-full" />
          <Skeleton className="mt-3 h-4 w-3/4" />
        </div>
      </div>
      <div className="mt-24">
        <CardGridSkeleton count={3} aspect="aspect-[3/2]" />
      </div>
    </div>
  );
}
