import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_UPDATED, LegalPage } from "@/components/site/legal-page";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Terms and Conditions",
  description: "The terms for using the ORLUNE website.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms and Conditions"
      updated={LEGAL_UPDATED}
      intro="By using this website you agree to these terms. They are written to be read, so please do."
    >
      <h2>About these terms</h2>
      <p>This website is operated by ORLUNE, based in the Philippines. “We” and “us” mean ORLUNE.</p>

      <h2>Our content is opinion and information</h2>
      <p>
        Our reviews, ratings and guides are honest editorial opinions, written for general information. They aren’t
        professional advice. Products change, so check the details, safety information and suitability with the seller or
        manufacturer before you buy.
      </p>

      <h2>Buying from stores</h2>
      <p>
        We don’t sell products. When you follow a link to a store such as Amazon, any purchase is between you and that store,
        under its terms. Prices, availability, delivery, returns and warranties are the store’s responsibility. We don’t
        show prices because they change frequently.
      </p>

      <h2>Affiliate links</h2>
      <p>
        Some links earn us a commission. See our <Link href="/affiliate-disclosure">affiliate disclosure</Link>.
      </p>

      <h2>Using our content</h2>
      <p>
        The text, ratings and selection of products on ORLUNE belong to us. You’re welcome to share links to our pages,
        including pinning them on Pinterest. Please don’t copy whole articles or reproduce our content commercially without
        permission. Product names, brands and logos belong to their owners.
      </p>

      <h2>Messages you send us</h2>
      <p>
        When you contact us, please don’t send anything unlawful, abusive or that you don’t have the right to share. We may
        use suggestions you send to improve the site, without obligation to you.
      </p>

      <h2>Links to other websites</h2>
      <p>We link to other websites for convenience. We don’t control them and aren’t responsible for their content or practices.</p>

      <h2>No guarantees</h2>
      <p>
        We work to keep the site accurate and available, but we provide it “as is”. To the extent the law allows, we aren’t
        liable for losses arising from your use of the site or from products bought through links on it. Nothing in these
        terms limits rights you have under Philippine consumer law that can’t be limited.
      </p>

      <h2>Governing law</h2>
      <p>These terms are governed by the laws of the Republic of the Philippines.</p>

      <h2>Changes</h2>
      <p>
        We may update these terms. The date at the top shows when they last changed. Questions? <Link href="/contact">Contact us</Link>.
      </p>
    </LegalPage>
  );
}
