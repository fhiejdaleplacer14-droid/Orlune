import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_UPDATED, LegalPage } from "@/components/site/legal-page";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Cookies & Tracking",
  description: "ORLUNE sets no cookies on visitors and uses no tracking scripts. Here is what we do count, and what stores do.",
  path: "/cookies",
});

export default function CookiesPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Cookies & Tracking"
      updated={LEGAL_UPDATED}
      intro="Short version: we don’t set cookies on visitors, and there are no third-party analytics or advertising trackers on this site."
    >
      <h2>Cookies</h2>
      <p>
        Reading ORLUNE doesn’t place any cookies in your browser, so there is no cookie banner to accept. The only cookies we
        use are for the private admin area, where they keep our editors signed in. Visitors never reach that area.
      </p>

      <h2>What we count</h2>
      <p>
        When you open a page, your browser sends us an anonymous note that the page was viewed. We add it to a daily total
        for that page, with the name of the website that sent you (such as pinterest.com) for the first page you open in a
        tab. To know it’s the first page, we keep a small marker in your browser’s storage for that tab only; it is never
        sent to us and is cleared when you close the tab.
      </p>
      <p>
        When you click a store button, your browser sends us a small, anonymous note that the click happened: which product
        and store link, the type of page, the article (if any), the time, and the name of the website that sent you (such as
        pinterest.com). It carries no cookie and we don’t store your IP address. This tells us which recommendations are
        useful. Read more in our <Link href="/privacy">Privacy Policy</Link>.
      </p>

      <h2>Sharing buttons</h2>
      <p>
        Our “Share” buttons are plain links. Nothing from Pinterest, Facebook or X loads on our pages unless you click one.
      </p>

      <h2>Stores you visit from ORLUNE</h2>
      <p>
        When you follow a link to Amazon or another store, that store may set its own cookies, for example to credit ORLUNE
        for a purchase. Those cookies are covered by the store’s own cookie and privacy policies, which you can manage on
        their site.
      </p>

      <h2>Blocking cookies</h2>
      <p>
        You can block or delete cookies in your browser settings at any time. Blocking them doesn’t affect how ORLUNE works.
      </p>
    </LegalPage>
  );
}
