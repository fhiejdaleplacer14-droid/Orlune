export interface Heading {
  id: string;
  text: string;
  level: 2 | 3;
}

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&nbsp;": " " };

function plainText(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (entity) => ENTITIES[entity] ?? entity)
    .replace(/\s+/g, " ")
    .trim();
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "section"
  );
}

/**
 * Gives every h2/h3 in the stored article HTML a stable id and returns them
 * for the table of contents. Existing ids are kept.
 */
export function withHeadingAnchors(html: string): { html: string; headings: Heading[] } {
  const headings: Heading[] = [];
  const used = new Set<string>();

  const output = html.replace(/<h([23])(\s[^>]*)?>([\s\S]*?)<\/h\1>/gi, (match, level: string, attributes = "", inner: string) => {
    const text = plainText(inner);
    if (!text) return match;

    const existing = /\sid=["']([^"']+)["']/i.exec(attributes)?.[1];
    let id = existing ?? slugify(text);
    if (!existing) {
      const base = id;
      for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    }
    used.add(id);
    headings.push({ id, text, level: Number(level) as 2 | 3 });

    return existing ? match : `<h${level} id="${id}"${attributes}>${inner}</h${level}>`;
  });

  return { html: output, headings };
}
