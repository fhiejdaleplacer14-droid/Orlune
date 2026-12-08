import Link from "next/link";
import { CloudinaryImage } from "@/components/ui/cloudinary-image";
import { ARTICLE_TYPE_LABELS, formatDate } from "@/lib/format";
import type { ArticleCard } from "@/types/public";

/** A large, image-led article teaser for the top of the blog and the homepage. */
export function FeaturedArticle({ article, eyebrow = "Latest" }: { article: ArticleCard; eyebrow?: string }) {
  return (
    <article className="group relative grid items-center gap-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-12">
      <div className="relative aspect-[3/2] overflow-hidden rounded-md bg-beige">
        {article.cover && (
          <CloudinaryImage
            media={article.cover}
            aspect="3:2"
            sizes="(min-width: 768px) 620px, 100vw"
            priority
            className="transition-transform duration-200 group-hover:scale-[1.02] motion-reduce:transition-none"
          />
        )}
      </div>
      <div>
        <p className="text-xs tracking-[0.15em] text-olive uppercase">{eyebrow} · {ARTICLE_TYPE_LABELS[article.type]}</p>
        <h2 className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">
          <Link href={`/blog/${article.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {article.title}
          </Link>
        </h2>
        <p className="mt-4 leading-relaxed text-muted">{article.excerpt}</p>
        <p className="mt-5 text-xs text-muted">
          <time dateTime={article.published_at}>{formatDate(article.published_at)}</time> · {article.reading_time_minutes} min read
        </p>
      </div>
      <span aria-hidden className="pointer-events-none absolute -inset-2 rounded-lg ring-olive group-has-[a:focus-visible]:ring-2" />
    </article>
  );
}
