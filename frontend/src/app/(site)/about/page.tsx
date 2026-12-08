import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/site/legal-page";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description: "ORLUNE is an independent fashion and styling journal: what we write about, how we choose pieces, and how we earn.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <LegalPage
      eyebrow="About"
      title="Fewer, better clothes, styled well"
      intro="ORLUNE is an independent fashion and styling journal for anyone who wants to dress well without buying more than they need. We share outfit ideas, styling guides and honest reviews of the pieces that make them work."
    >
      <h2>What we write about</h2>
      <p>
        Clothing, shoes, bags, jewelry and accessories, and above all how to wear them together. You’ll find capsule wardrobe
        guides, outfit formulas for work and weekends, comparisons that help you choose, and collections of pieces we’d wear
        ourselves. Much of our audience finds us on Pinterest, so we keep things visual, calm and easy to browse.
      </p>

      <h2>How we choose</h2>
      <p>
        We look at fabric, fit, construction, comfort and how many outfits a piece can work in. We would rather recommend one
        versatile thing than twenty trend pieces you’ll wear once.
      </p>
      <p>
        Where you see a rating, it is ORLUNE’s own score out of 10. It is never a customer rating copied from a store, and we
        don’t publish prices because they change too often to be reliable.
      </p>

      <h2>How we earn</h2>
      <p>
        Some links are affiliate links, including links to Amazon. If you buy through one, we may earn a small commission at no
        extra cost to you. That income keeps the journal running. It doesn’t change what we recommend or how we rate it. Read
        our <Link href="/affiliate-disclosure">affiliate disclosure</Link> for the details.
      </p>

      <h2>Get in touch</h2>
      <p>
        Want a piece reviewed, or spotted a mistake? <Link href="/contact">Send us a message</Link>.
      </p>
    </LegalPage>
  );
}
