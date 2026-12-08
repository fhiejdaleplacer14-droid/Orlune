import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LEGAL_UPDATED, LegalPage } from "@/components/site/legal-page";
import { siteConfig } from "@/config/site";
import { getSettings } from "@/lib/api/public";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Affiliate Disclosure",
  description: "How ORLUNE earns money through affiliate links, including as an Amazon Associate.",
  path: "/affiliate-disclosure",
});

async function AmazonLine() {
  const settings = await getSettings();
  const line = (settings.status === "ok" && settings.data.amazon_associates_disclosure) || siteConfig.amazonDisclosureFallback;
  return <strong>{line}</strong>;
}

export default function AffiliateDisclosurePage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Affiliate Disclosure"
      updated={LEGAL_UPDATED}
      intro="ORLUNE is free to read. We earn money through affiliate links, and we want you to know exactly how that works."
    >
      <h2>Amazon Associates</h2>
      <p>
        ORLUNE is a participant in the Amazon Services LLC Associates Program, an affiliate advertising program designed to
        provide a means for sites to earn advertising fees by advertising and linking to Amazon.
      </p>
      <p>
        <Suspense fallback={<strong>{siteConfig.amazonDisclosureFallback}</strong>}>
          <AmazonLine />
        </Suspense>
      </p>

      <h2>What this means for you</h2>
      <ul>
        <li>If you buy something after clicking one of our links, the store may pay us a commission.</li>
        <li>You pay the same price. The commission comes from the store, not from you.</li>
        <li>Buttons such as “Check on Amazon” are affiliate links. They take you straight to the store’s own page.</li>
      </ul>

      <h2>Our editorial promise</h2>
      <p>
        We choose products on their merits. Our ratings are our own, and earning a commission doesn’t change what we
        recommend, how we rate it, or what we say about its downsides. We don’t accept payment for reviews or ratings.
      </p>

      <h2>Where you’ll see this</h2>
      <p>
        We show a short disclosure next to store buttons, at the top of articles that contain affiliate links, and at the
        bottom of every page. Questions? <Link href="/contact">Contact us</Link>.
      </p>
    </LegalPage>
  );
}
