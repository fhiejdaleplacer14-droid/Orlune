import { Star } from "lucide-react";

/** Scores from this value up earn the "Top rated" badge on product cards. */
export const TOP_RATED_FROM = 9;

/** Five stars filled in proportion to a 1–10 score. Decorative: the number beside it is what's read out. */
function Stars({ value, className }: { value: number; className: string }) {
  const percent = `${Math.min(100, Math.max(0, value * 10))}%`;
  return (
    <span aria-hidden className="relative inline-flex shrink-0">
      <span className="flex text-line">
        {Array.from({ length: 5 }, (_, index) => (
          <Star key={index} className={`${className} fill-current`} strokeWidth={0} />
        ))}
      </span>
      <span className="absolute inset-y-0 left-0 flex overflow-hidden text-olive" style={{ width: percent }}>
        {Array.from({ length: 5 }, (_, index) => (
          <Star key={index} className={`${className} shrink-0 fill-current`} strokeWidth={0} />
        ))}
      </span>
    </span>
  );
}

/** ORLUNE's own editorial score (1–10). Never an Amazon customer rating. */
export function Rating({ value, size = "sm" }: { value: number | null; size?: "sm" | "lg" }) {
  if (value === null) return null;

  if (size === "lg") {
    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <p className="flex items-baseline gap-1.5">
          <span className="font-serif text-4xl leading-none">{value}</span>
          <span className="text-sm text-muted">/ 10</span>
        </p>
        <Stars value={value} className="size-4" />
        <span className="text-xs tracking-[0.15em] text-muted uppercase">ORLUNE rating</span>
      </div>
    );
  }

  return (
    <p className="flex items-center gap-1.5 text-xs text-muted">
      <Stars value={value} className="size-3" />
      <span>
        <span className="sr-only">ORLUNE rating: </span>
        <span className="font-medium text-charcoal">{value}</span>/10
      </span>
    </p>
  );
}
