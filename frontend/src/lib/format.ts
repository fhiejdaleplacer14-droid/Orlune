import type { ArticleType } from "@/types/public";

export const ARTICLE_TYPE_LABELS: Record<ArticleType, string> = {
  review: "Review",
  buying_guide: "Buying guide",
  comparison: "Comparison",
  recommendation: "Recommendation",
  lifestyle: "Lifestyle",
  tutorial: "Tutorial",
};

/** "1 December 2026". Fixed to UTC so server and browser agree. */
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(iso),
  );
}

/** Plain text with blank-line paragraph breaks, as stored by the admin. */
export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}
