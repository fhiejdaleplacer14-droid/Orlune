import Link from "next/link";
import { ArticleGrid } from "@/components/article/article-card";
import { ComparisonTable } from "@/components/article/comparison-table";
import { ShareLinks } from "@/components/article/share-links";
import { ShopThePost } from "@/components/article/shop-the-post";
import { TableOfContents } from "@/components/article/table-of-contents";
import { AffiliateNote, ProductCard } from "@/components/product/product-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { CloudinaryImage } from "@/components/ui/cloudinary-image";
import { siteConfig } from "@/config/site";
import { withHeadingAnchors } from "@/lib/article-html";
import { cloudinaryUrl } from "@/lib/cloudinary";
import { ARTICLE_TYPE_LABELS, formatDate } from "@/lib/format";
import type { Article, ArticleCard } from "@/types/public";

/**
 * The full article layout. Used by the public article page and by the admin preview,
 * so a preview shows exactly what readers will see.
 */
export function ArticleView({
  article,
  related,
  disclosure,
}: {
  article: Article;
  related: ArticleCard[];
  disclosure: string | null;
}) {
  // Stored HTML is written in the admin only and sanitised on save (Phase 5).
  const { html, headings } = withHeadingAnchors(article.content);
  const url = new URL(`/blog/${article.slug}`, siteConfig.url).toString();
  // A draft opened in the admin preview has no publish date yet.
  const publishedAt = article.published_at as string | null;
  const picks = article.products;
  const compare = picks.length >= 2;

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
          {publishedAt ? <time dateTime={publishedAt}>{formatDate(publishedAt)}</time> : "Not published yet"} ·{" "}
          {article.reading_time_minutes} min read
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

          {compare && <ComparisonTable article={article} />}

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

      {/* With two or more picks the comparison table already lists them all, with buttons. */}
      {picks.length === 1 && (
        <section aria-labelledby="picks" className="mt-20 border-t border-line pt-12">
          <h2 id="picks" className="font-serif text-3xl">
            The product in this article
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {picks.map((product) => (
              <li key={product.slug}>
                <ProductCard product={product} note={product.note} context={{ source: "article", article: article.slug }} />
              </li>
            ))}
          </ul>
          {picks.some((product) => product.offer) && <AffiliateNote />}
        </section>
      )}

      {related.length > 0 && (
        <section aria-labelledby="related" className="mt-20 border-t border-line pt-12">
          <h2 id="related" className="font-serif text-3xl">
            Keep reading
          </h2>
          <div className="mt-8">
            <ArticleGrid articles={related} />
          </div>
        </section>
      )}
    </article>
  );
}
