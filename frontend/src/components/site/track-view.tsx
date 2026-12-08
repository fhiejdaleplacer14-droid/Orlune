"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { pageViewFor, recordPageView } from "@/lib/page-view";

/** Counts a page view on every public page, including client-side navigations. Renders nothing. */
export function TrackView() {
  const pathname = usePathname();
  // Development renders effects twice; count each path once per visit to it.
  const last = useRef<string | null>(null);

  useEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;

    const view = pageViewFor(pathname);
    if (view) recordPageView(view);
  }, [pathname]);

  return null;
}
