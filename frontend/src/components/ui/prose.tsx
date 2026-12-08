import { paragraphs } from "@/lib/format";

/** Renders admin-entered plain text as paragraphs. Never as HTML. */
export function PlainText({ text, className = "" }: { text: string; className?: string }) {
  return (
    <div className={`space-y-4 leading-relaxed ${className}`}>
      {paragraphs(text).map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </div>
  );
}
