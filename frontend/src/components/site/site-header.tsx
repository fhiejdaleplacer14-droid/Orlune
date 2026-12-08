import { mainNav } from "@/config/site";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";
import { SearchForm } from "./search-form";
import { Wordmark } from "./wordmark";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-ivory/95 backdrop-blur supports-[backdrop-filter]:bg-ivory/85">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-40 focus:rounded focus:bg-charcoal focus:px-3 focus:py-2 focus:text-sm focus:text-ivory"
      >
        Skip to content
      </a>
      <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
        <Wordmark />
        <nav aria-label="Main" className="hidden md:block">
          <NavLinks items={mainNav} className="flex items-center gap-8 text-sm" linkClassName="text-muted" />
        </nav>
        <div className="hidden w-60 md:block">
          <SearchForm id="header-search" />
        </div>
        <MobileMenu />
      </div>
    </header>
  );
}
