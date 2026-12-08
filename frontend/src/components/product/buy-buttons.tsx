"use client";

import { ExternalLink } from "lucide-react";
import type { MouseEvent } from "react";
import { isStaffBrowser } from "@/lib/staff";
import type { CardOffer, Offer } from "@/types/public";

export type ClickSource = "product" | "article" | "collection" | "home" | "explore" | "category" | "brand";

export interface ClickContext {
  source: ClickSource;
  /** Slug of the article the click came from, when there is one. */
  article?: string;
}

/**
 * Tells ORLUNE an offer was clicked. Fire-and-forget: a form-encoded beacon
 * needs no CORS preflight, survives the page being left, and never blocks the link.
 * Only the referrer's host is stored by the API; no IP address is kept.
 */
export function recordClick(offer: Pick<CardOffer, "id">, { source, article }: ClickContext): void {
  const api = process.env.NEXT_PUBLIC_API_URL;
  if (!api || typeof navigator === "undefined" || typeof navigator.sendBeacon !== "function") return;
  // Signed-in staff browsers are not counted (see lib/staff.ts).
  if (isStaffBrowser()) return;

  const body = new URLSearchParams({ offer_id: String(offer.id), source });
  if (article) body.set("article", article);
  if (document.referrer) body.set("referrer", document.referrer);

  try {
    navigator.sendBeacon(`${api.replace(/\/$/, "")}/affiliate-clicks`, body);
  } catch {
    // Counting is best-effort; the visitor still reaches the store.
  }
}

const sizes = {
  lg: "h-12 w-full px-6 text-sm",
  md: "h-10 w-full px-5 text-sm sm:w-auto",
  sm: "h-9 px-4 text-xs",
};

/**
 * One transparent link straight to the store (Amazon link rules): the real URL,
 * a new tab, rel="sponsored", and a plain label. No prices.
 */
export function OfferLink({ offer, context, size = "lg", variant = "primary", className = "" }: {
  offer: CardOffer;
  context: ClickContext;
  size?: keyof typeof sizes;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  const track = (event: MouseEvent<HTMLAnchorElement>) => {
    // Left click, or middle click (auxclick) to open in a background tab.
    if (event.type === "click" || event.button === 1) recordClick(offer, context);
  };

  return (
    <a
      href={offer.url}
      target="_blank"
      rel="sponsored noopener"
      onClick={track}
      onAuxClick={track}
      className={`inline-flex items-center justify-center gap-2 rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive ${sizes[size]} ${
        variant === "primary"
          ? "bg-charcoal text-ivory hover:bg-charcoal/90"
          : "border border-charcoal/20 bg-white hover:border-charcoal"
      } ${className}`}
    >
      Check on {offer.merchant}
      <ExternalLink aria-hidden className={size === "sm" ? "size-3.5" : "size-4"} />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

/** Every offer of a product, primary first, with the disclosures that apply right beside them. */
export function BuyButtons({ offers, context, disclosure }: {
  offers: Offer[];
  context: ClickContext;
  /** The Amazon Associates line, shown beside Amazon offers. */
  disclosure?: string | null;
}) {
  if (offers.length === 0) {
    return (
      <p className="rounded-md border border-line bg-white px-4 py-3 text-sm text-muted">
        We don’t have a store link for this product right now.
      </p>
    );
  }

  const sorted = [...offers].sort((a, b) => Number(b.is_primary) - Number(a.is_primary));
  const notes = new Set(sorted.map((offer) => offer.disclosure).filter((note): note is string => Boolean(note)));
  if (disclosure && sorted.some((offer) => /amazon/i.test(offer.merchant))) notes.add(disclosure);

  return (
    <div>
      <ul className="flex flex-col gap-2.5">
        {sorted.map((offer, index) => (
          <li key={offer.id}>
            <OfferLink offer={offer} context={context} variant={index === 0 ? "primary" : "secondary"} />
          </li>
        ))}
      </ul>
      {notes.size > 0 && (
        <div className="mt-3 space-y-1 text-xs leading-relaxed text-muted">
          {[...notes].map((note) => (
            <p key={note}>{note}</p>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Pinned to the bottom of the screen on phones, so the store link is visible
 * without scrolling past the photos. Hidden on wide screens, where the
 * buttons already sit beside the gallery.
 */
export function StickyBuyBar({ offer, name }: { offer: CardOffer; name: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-ivory/95 px-5 py-3 backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-xl items-center gap-3">
        <p className="min-w-0 flex-1 truncate font-serif text-lg">{name}</p>
        <OfferLink offer={offer} context={{ source: "product" }} size="sm" className="shrink-0" />
      </div>
    </div>
  );
}
