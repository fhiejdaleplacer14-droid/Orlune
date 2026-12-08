import Link from "next/link";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";

export const metadata = { title: "Page not found" };

/** Used for unknown URLs and for notFound() anywhere on the site, so it carries the full shell. */
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-5 py-28 text-center">
        <p className="text-xs font-medium tracking-[0.2em] text-olive uppercase">404</p>
        <h1 className="mt-4 font-serif text-4xl sm:text-5xl">We couldn’t find that page</h1>
        <p className="mt-4 text-muted">It may have moved, or the link may be mistyped.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/blog" className="rounded-full bg-charcoal px-5 py-2.5 text-sm text-ivory hover:bg-charcoal/90">
            Read the journal
          </Link>
          <Link href="/" className="rounded-full border border-line bg-white px-5 py-2.5 text-sm hover:border-charcoal">
            Go home
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
