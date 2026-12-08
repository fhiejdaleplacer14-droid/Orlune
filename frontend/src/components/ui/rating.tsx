/** ORLUNE's own editorial score (1–10). Never an Amazon customer rating. */
export function Rating({ value, size = "sm" }: { value: number | null; size?: "sm" | "lg" }) {
  if (value === null) return null;

  if (size === "lg") {
    return (
      <p className="flex items-baseline gap-1.5">
        <span className="font-serif text-4xl leading-none">{value}</span>
        <span className="text-sm text-muted">/ 10</span>
        <span className="ml-2 text-xs tracking-[0.15em] text-muted uppercase">ORLUNE rating</span>
      </p>
    );
  }

  return (
    <p className="text-xs text-muted">
      <span className="sr-only">ORLUNE rating: </span>
      <span className="font-medium text-charcoal">{value}</span>/10
    </p>
  );
}
