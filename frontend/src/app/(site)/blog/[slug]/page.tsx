import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArticleView } from "@/components/article/article-view";
import { Unavailable } from "@/components/site/unavailable";
import { Skeleton } from "@/components/ui/skeleton";
import { getArticle, getSettings } from "@/lib/api/public";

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

  const disclosure = settings.status === "ok" ? settings.data.affiliate_disclosure : null;
  return <ArticleView article={result.data.data} related={result.data.related.articles} disclosure={disclosure} />;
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
