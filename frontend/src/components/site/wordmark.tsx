import Link from "next/link";
import { siteConfig } from "@/config/site";

/** The typeset ORLUNE wordmark: Cormorant 500, widely tracked, no symbol. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`font-serif text-2xl font-medium tracking-[0.3em] text-charcoal ${className}`}
      aria-label={`${siteConfig.name} home`}
    >
      {siteConfig.name}
    </Link>
  );
}
