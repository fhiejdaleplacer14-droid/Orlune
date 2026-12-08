"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { mainNav } from "@/config/site";
import { NavLinks } from "./nav-links";
import { SearchForm } from "./search-form";

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="-mr-2 flex size-10 items-center justify-center rounded-full text-charcoal hover:bg-beige focus-visible:outline-2 focus-visible:outline-olive"
      >
        {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
        <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
      </button>

      {open && (
        <div id={panelId} className="absolute inset-x-0 top-full border-b border-line bg-ivory px-5 pt-4 pb-6 shadow-sm">
          <SearchForm id="mobile-search" />
          <nav aria-label="Main" className="mt-4">
            <NavLinks
              items={mainNav}
              onNavigate={() => setOpen(false)}
              className="divide-y divide-line"
              linkClassName="block py-3 font-serif text-xl text-muted"
            />
          </nav>
        </div>
      )}
    </div>
  );
}
