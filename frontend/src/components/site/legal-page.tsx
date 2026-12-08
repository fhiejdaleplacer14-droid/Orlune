import { PageContainer } from "./page-header";

/** Shared frame for About and the legal pages: readable measure, last-updated date. */
export function LegalPage({ eyebrow, title, updated, intro, children }: {
  eyebrow: string;
  title: string;
  /** ISO date the text last changed. */
  updated?: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <PageContainer>
      <article className="mx-auto max-w-2xl">
        <header>
          <p className="text-xs font-medium tracking-[0.2em] text-olive uppercase">{eyebrow}</p>
          <h1 className="mt-3 font-serif text-4xl leading-tight sm:text-5xl">{title}</h1>
          {intro && <p className="mt-4 text-lg leading-relaxed text-muted">{intro}</p>}
          {updated && (
            <p className="mt-4 text-sm text-muted">
              Last updated <time dateTime={updated}>{new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(updated))}</time>
            </p>
          )}
        </header>
        <div className="article-body mt-10">{children}</div>
      </article>
    </PageContainer>
  );
}

export const LEGAL_UPDATED = "2026-12-07";
