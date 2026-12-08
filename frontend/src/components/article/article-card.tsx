import Link from "next/link";
import { CloudinaryImage } from "@/components/ui/cloudinary-image";
import { ARTICLE_TYPE_LABELS } from "@/lib/format";
import type { ArticleCard as ArticleCardData } from "@/types/public";

export function ArticleCard({ article, sizes = "(min-width: 1024px) 360px, (min-width: 640px) 45vw, 100vw", priority = false }: {
  article: ArticleCardData;
  sizes?: string;
  priority?: boolean;
}) {
  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[3/2] overflow-hidden rounded-md bg-beige">
        {article.cover && (
          <CloudinaryImage
            media={article.cover}
            aspect="3:2"
            sizes={sizes}
            priority={priority}
            className="transition-transform duration-200 group-hover:scale-[1.02] motion-reduce:transition-none"
          />
        )}
      </div>
      <p className="mt-4 text-xs tracking-[0.15em] text-olive uppercase">{ARTICLE_TYPE_LABELS[article.type]}</p>
      <h3 className="mt-1.5 font-serif text-2xl leading-snug">
        <Link href={`/blog/${article.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
          {article.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-3 text-sm text-muted">{article.excerpt}</p>
      <p className="mt-3 text-xs text-muted">{article.reading_time_minutes} min read</p>
      <span aria-hidden className="pointer-events-none absolute -inset-2 rounded-lg ring-olive group-has-[a:focus-visible]:ring-2" />
    </article>
  );
}

export function ArticleGrid({ articles, columns = 3 }: { articles: ArticleCardData[]; columns?: 2 | 3 }) {
  return (
    <ul className={`grid gap-x-6 gap-y-12 sm:grid-cols-2 ${columns === 3 ? "lg:grid-cols-3" : ""}`}>
      {articles.map((article) => (
        <li key={article.slug}>
          <ArticleCard article={article} />
        </li>
      ))}
    </ul>
  );
}
