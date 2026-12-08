import type { Metadata } from "next";
import { Suspense } from "react";
import { ArticleGrid } from "@/components/article/article-card";
import { FeaturedArticle } from "@/components/article/featured-article";
import { ActiveArticleFilters, BlogFilters, blogHref } from "@/components/article/blog-filters";
import { PageContainer, PageHeader } from "@/components/site/page-header";
import { Unavailable } from "@/components/site/unavailable";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { CardGridSkeleton, Skeleton } from "@/components/ui/skeleton";
import { getArticles, queryString, type ArticleQuery } from "@/lib/api/public";
import { parseArticleQuery, toLinkParams } from "@/lib/search-params";
import type { ArticleCard } from "@/types/public";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Journal",
  description: "Outfit ideas, styling guides and honest reviews of clothing, shoes, bags and jewelry from ORLUNE.",
  path: "/blog",
});

export default function BlogPage({ searchParams }: PageProps<"/blog">) {
  return (
    <PageContainer>
      <PageHeader eyebrow="Journal" title="Outfit ideas, guides and reviews" description="Practical styling advice and honest reviews of the pieces worth owning." />
      <Suspense fallback={<BlogSkeleton />}>
        <Blog searchParams={searchParams} />
      </Suspense>
    </PageContainer>
  );
}

async function Blog({ searchParams }: Pick<PageProps<"/blog">, "searchParams">) {
  const query = parseArticleQuery(await searchParams);
  return (
    <>
      <BlogFilters query={query} />
      <ActiveArticleFilters query={query} />
      <Suspense key={queryString(query)} fallback={<CardGridSkeleton count={6} aspect="aspect-[3/2]" />}>
        <ArticleResults query={query} />
      </Suspense>
    </>
  );
}

async function ArticleResults({ query }: { query: ArticleQuery }) {
  const result = await getArticles(query);
  if (result.status !== "ok") return <Unavailable what="The journal" />;

  const { data: articles, meta } = result.data;
  const filtered = Boolean(query.q || query.type || query.tag);

  if (articles.length === 0 && meta.total > 0) {
    return <EmptyState title={`There is no page ${meta.current_page}`} action={{ label: "Back to page 1", href: blogHref({ ...query, page: undefined }) }} />;
  }
  if (articles.length === 0) {
    return filtered ? (
      <EmptyState title="No articles match" message="Try another search or type." action={{ label: "See all articles", href: "/blog" }} />
    ) : (
      <EmptyState title="No articles yet" message="The first stories are on their way." />
    );
  }

  // The newest article leads the unfiltered first page.
  const [featured, ...rest] = !filtered && meta.current_page === 1 ? articles : [undefined, ...articles];

  return (
    <div className="mt-10">
      {featured && <FeaturedArticle article={featured} />}
      {rest.length > 0 && (
        <div className={featured ? "mt-16 border-t border-line pt-12" : ""}>
          <ArticleGrid articles={rest as ArticleCard[]} />
        </div>
      )}
      <Pagination meta={meta} path="/blog" params={toLinkParams(query)} />
    </div>
  );
}

function BlogSkeleton() {
  return (
    <div role="status" className="mt-10">
      <span className="sr-only">Loading…</span>
      <div className="flex gap-2">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-9 w-24 rounded-full" />
        ))}
      </div>
      <div className="mt-10">
        <CardGridSkeleton count={6} aspect="aspect-[3/2]" />
      </div>
    </div>
  );
}
