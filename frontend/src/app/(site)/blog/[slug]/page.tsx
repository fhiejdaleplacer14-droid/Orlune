import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArticleGrid } from "@/components/article/article-card";
import { ShareLinks } from "@/components/article/share-links";
import { ShopThePost } from "@/components/article/shop-the-post";
import { TableOfContents } from "@/components/article/table-of-contents";
import { AffiliateNote, ProductCard } from "@/components/product/product-card";
import { Unavailable } from "@/components/site/unavailable";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { CloudinaryImage } from "@/components/ui/cloudinary-image";
import { Skeleton } from "@/components/ui/skeleton";
import { siteConfig } from "@/config/site";
import { getArticle, getSettings } from "@/lib/api/public";
import { withHeadingAnchors } from "@/lib/article-html";
import { cloudinaryUrl } from "@/lib/cloudinary";
import { ARTICLE_TYPE_LABELS, formatDate } from "@/lib/format";

type Props = PageProps<"/blog/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await getArticle(slug);
  if (result.status !== "ok") return { title: result.status === "not_found" ? "Article not found" : "Article" };

  const { seo } = result.data.data;
  return { title: seo.title, description: seo.description ?? undefined, alternates: { canonical: `/blog/${slug}` } };
}

export default function ArticlePage({ params }: Props) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <ArticleDetail params={params} />
    </Suspense>
  );
}

async function ArticleDetail({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const [result, settings] = await Promise.all([getArticle(slug), getSettings()]);

  if (result.status === "not_found") notFound();
  if (result.status === "unavailable") return <Unavailable what="This article" />;

  const { data: article, related } = result.data;
  // Stored HTML is written in the admin only (sanitised on save from Phase 5); see the Phase 4 decision log.
  const { html, headings } = withHeadingAnchors(article.content);
  const disclosure = settings.status === "ok" ? settings.data.affiliate_disclosure : null;
  const url = new URL(`/blog/${article.slug}`, siteConfig.url).toString();

  return (
    <article className="mx-auto w-full max-w-6xl px-5 pt-8 sm:px-8">
      <Breadcrumbs
        items={[
          { label: "Journal", href: "/blog" },
          { label: ARTICLE_TYPE_LABELS[article.type], href: `/blog?type=${article.type}` },
          { label: article.title },
        ]}
      />

      <header className="mx-auto mt-10 max-w-3xl text-center">
        <p className="text-xs font-medium tracking-[0.2em] text-olive uppercase">{ARTICLE_TYPE_LABELS[article.type]}</p>
        <h1 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl">{article.title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">{article.excerpt}</p>
        <p className="mt-6 text-sm text-muted">
          {article.author && <>By {article.author.name} · </>}
          <time dateTime={article.published_at}>{formatDate(article.published_at)}</time> · {article.reading_time_minutes} min read
        </p>
      </header>

      {article.cover && (
        <div className="relative mt-10 aspect-[3/2] overflow-hidden rounded-md bg-beige md:aspect-[2/1]">
          <CloudinaryImage media={article.cover} aspect="2:1" sizes="(min-width: 1152px) 1088px, 100vw" priority />
        </div>
      )}

      <div className="mt-12 grid gap-10 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
        <aside>
          <TableOfContents headings={headings} />
        </aside>

        <div className="max-w-2xl">
          {article.has_affiliate_links && disclosure && (
            <p className="mb-10 rounded-md bg-beige px-5 py-4 text-sm text-muted">
              {disclosure}{" "}
              <Link href="/affiliate-disclosure" className="underline underline-offset-2 hover:text-charcoal">
                Learn more
              </Link>
            </p>
          )}

          <ShopThePost article={article} />

          <div className="article-body" dangerouslySetInnerHTML={{ __html: html }} />

          {article.tags.length > 0 && (
            <ul className="mt-12 flex flex-wrap gap-2" aria-label="Tags">
              {article.tags.map((tag) => (
                <li key={tag.slug}>
                  <Link href={`/blog?tag=${tag.slug}`} className="block rounded-full bg-beige px-3 py-1.5 text-xs hover:bg-line">
                    {tag.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-10 border-t border-line pt-6">
            <ShareLinks
              url={url}
              title={article.title}
              image={article.cover ? cloudinaryUrl(article.cover.url, { width: 1000, aspect: "2:3" }) : undefined}
            />
          </div>
        </div>
      </div>

      {article.products.length > 0 && (
        <section aria-labelledby="picks" className="mt-20 border-t border-line pt-12">
          <h2 id="picks" className="font-serif text-3xl">
            Products in this article
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {article.products.map((product) => (
              <li key={product.slug}>
                <ProductCard product={product} note={product.note} context={{ source: "article", article: article.slug }} />
              </li>
            ))}
          </ul>
          {article.products.some((product) => product.offer) && <AffiliateNote />}
        </section>
      )}

      {related.articles.length > 0 && (
        <section aria-labelledby="related" className="mt-20 border-t border-line pt-12">
          <h2 id="related" className="font-serif text-3xl">
            Keep reading
          </h2>
          <div className="mt-8">
            <ArticleGrid articles={related.articles} />
          </div>
        </section>
      )}
    </article>
  );
}

function ArticleSkeleton() {
  return (
    <div role="status" className="mx-auto w-full max-w-6xl px-5 pt-8 sm:px-8">
      <span className="sr-only">Loading article…</span>
      <Skeleton className="h-3 w-48" />
      <div className="mx-auto mt-10 flex max-w-3xl flex-col items-center">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="mt-5 h-12 w-full" />
        <Skeleton className="mt-3 h-12 w-2/3" />
        <Skeleton className="mt-6 h-4 w-1/2" />
      </div>
      <Skeleton className="mt-10 aspect-[3/2] w-full rounded-md md:aspect-[2/1]" />
    </div>
  );
}
