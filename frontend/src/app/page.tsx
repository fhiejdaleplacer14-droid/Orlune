// Phase 1 foundation page: confirms frontend → Laravel → PostgreSQL connectivity.
// Replaced by the real homepage in Phase 4.
import { Suspense } from "react";
import { siteConfig } from "@/config/site";
import { SystemStatus } from "@/components/system/system-status";

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-6 py-24">
      <h1 className="font-serif text-6xl font-medium tracking-[0.3em]">{siteConfig.name}</h1>
      <p className="mt-4 text-muted">{siteConfig.tagline}</p>

      <section className="mt-16 border-t border-line pt-8">
        <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-muted">
          Development status
        </h2>
        <Suspense fallback={<p className="mt-4 text-sm text-muted">Checking services…</p>}>
          <SystemStatus />
        </Suspense>
      </section>
    </main>
  );
}
