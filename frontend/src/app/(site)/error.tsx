"use client";

import Link from "next/link";

export default function SiteError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-5 py-28 text-center">
      <p className="text-xs font-medium tracking-[0.2em] text-olive uppercase">Something went wrong</p>
      <h1 className="mt-4 font-serif text-4xl">This page didn’t load</h1>
      <p className="mt-4 text-muted">Please try again. If it keeps happening, come back in a few minutes.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-full bg-charcoal px-5 py-2.5 text-sm text-ivory hover:bg-charcoal/90"
        >
          Try again
        </button>
        <Link href="/" className="rounded-full border border-line bg-white px-5 py-2.5 text-sm hover:border-charcoal">
          Go home
        </Link>
      </div>
    </div>
  );
}
