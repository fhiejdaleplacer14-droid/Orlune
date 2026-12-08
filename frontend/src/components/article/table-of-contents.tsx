import type { Heading } from "@/lib/article-html";

function TocList({ headings }: { headings: Heading[] }) {
  return (
    <ol className="space-y-2 text-sm">
      {headings.map((heading) => (
        <li key={heading.id} className={heading.level === 3 ? "pl-4" : ""}>
          <a href={`#${heading.id}`} className="text-muted hover:text-charcoal">
            {heading.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** Sticky list beside the article on wide screens; a collapsible block above it on small ones. */
export function TableOfContents({ headings }: { headings: Heading[] }) {
  if (headings.length < 2) return null;

  return (
    <>
      <details className="rounded-md border border-line bg-white px-5 py-4 lg:hidden">
        <summary className="cursor-pointer text-xs font-medium tracking-[0.2em] uppercase">In this article</summary>
        <nav aria-label="Table of contents" className="mt-4">
          <TocList headings={headings} />
        </nav>
      </details>
      <nav aria-label="Table of contents" className="hidden lg:sticky lg:top-24 lg:block">
        <p className="text-xs font-medium tracking-[0.2em] uppercase">In this article</p>
        <div className="mt-4 border-l border-line pl-4">
          <TocList headings={headings} />
        </div>
      </nav>
    </>
  );
}
