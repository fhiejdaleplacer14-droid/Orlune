import Form from "next/form";
import { Search } from "lucide-react";

/** Searches the journal. A plain GET form, so it also works without JavaScript. */
export function SearchForm({ id, autoFocus = false }: { id: string; autoFocus?: boolean }) {
  return (
    <Form action="/blog" role="search" className="relative">
      <label htmlFor={id} className="sr-only">
        Search the journal
      </label>
      <input
        id={id}
        name="q"
        type="search"
        placeholder="Search outfit ideas"
        autoFocus={autoFocus}
        maxLength={100}
        className="h-10 w-full rounded-full border border-line bg-white pr-4 pl-10 text-sm placeholder:text-muted focus:border-olive focus:outline-none focus-visible:ring-2 focus-visible:ring-olive/30"
      />
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
    </Form>
  );
}
