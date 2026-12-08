export const siteConfig = {
  name: "ORLUNE",
  tagline: "Discover More. Choose Better.",
  /** Public address, for canonical links. Netlify sets `URL` during its builds. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? process.env.URL ?? "http://localhost:3000",
  /** Shown only if the API's own disclosure setting cannot be loaded. Amazon requires this line. */
  amazonDisclosureFallback: "As an Amazon Associate, ORLUNE earns from qualifying purchases.",
} as const;

export interface NavItem {
  label: string;
  href: string;
}

/** Blog-first: the journal leads, the shop follows. */
export const mainNav: NavItem[] = [
  { label: "Journal", href: "/blog" },
  { label: "Shop the edit", href: "/explore" },
  { label: "Collections", href: "/collections" },
  { label: "About", href: "/about" },
];

export const companyNav: NavItem[] = [
  { label: "Journal", href: "/blog" },
  { label: "Shop the edit", href: "/explore" },
  { label: "Collections", href: "/collections" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const legalNav: NavItem[] = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms and Conditions", href: "/terms" },
  { label: "Affiliate Disclosure", href: "/affiliate-disclosure" },
  { label: "Cookies & Tracking", href: "/cookies" },
];
