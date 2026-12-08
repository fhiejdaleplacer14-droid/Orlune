import { serializeJsonLd } from "@/lib/structured-data";

/** Structured data for search engines. The JSON is escaped, so page text cannot end the script early. */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
