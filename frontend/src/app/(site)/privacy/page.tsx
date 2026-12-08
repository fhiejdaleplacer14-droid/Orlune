import type { Metadata } from "next";
import Link from "next/link";
import { LEGAL_UPDATED, LegalPage } from "@/components/site/legal-page";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: "What personal information ORLUNE collects, why, and your rights under the Philippine Data Privacy Act of 2012.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      updated={LEGAL_UPDATED}
      intro="We collect as little as we can. This page explains what we do collect, why, and what you can ask us to do with it."
    >
      <h2>Who we are</h2>
      <p>
        This website is run by ORLUNE, based in the Philippines. We handle personal information in line with the Data
        Privacy Act of 2012 (Republic Act No. 10173) and its implementing rules. You can reach us about privacy through
        our <Link href="/contact">contact form</Link>.
      </p>

      <h2>What we collect</h2>
      <h3>When you contact us</h3>
      <p>
        The contact form asks for your name, email address, a topic and your message. We use them only to read and answer
        your message. We don’t add you to a mailing list and we don’t sell or share your details.
      </p>
      <h3>When you read a page</h3>
      <p>
        We count page views so we know which articles and products people read. Each view adds one to a daily total for that
        page; we store the page, the day and, for the first page you open in a tab, the name of the website that sent you
        (for example, pinterest.com). We do not record your IP address, set a cookie or give you an identifier, so views
        can’t be linked to you or to each other.
      </p>
      <h3>When you click a store link</h3>
      <p>
        When you click a button such as “Check on Amazon”, we count the click so we know which products and articles people
        find useful. We record the product and store link, the kind of page you clicked from, the article (if any), the
        time, and the name of the website that sent you to us (for example, pinterest.com, never the full address). We do
        not record your IP address, and the count is not linked to you.
      </p>
      <h3>Technical information</h3>
      <p>
        To protect the site from abuse, our servers briefly use your IP address to limit how many requests can be made in a
        short time. It isn’t stored with clicks or messages. Our hosting providers also keep standard technical logs (such
        as IP address, browser type and the pages requested) for security and reliability.
      </p>

      <h2>What we don’t do</h2>
      <ul>
        <li>We don’t use third-party analytics, advertising or social media tracking scripts. The counts above are our own.</li>
        <li>We don’t set cookies on visitors. See <Link href="/cookies">Cookies &amp; Tracking</Link>.</li>
        <li>We don’t have customer accounts, and we don’t sell anything directly.</li>
      </ul>

      <h2>Stores we link to</h2>
      <p>
        When you follow a link to Amazon or another store, you leave ORLUNE. That store collects its own information, for
        example to credit us for a purchase, under its own privacy policy. We don’t receive your name, address or what you
        bought.
      </p>

      <h2>Who processes data for us</h2>
      <p>
        We use trusted providers to run the site: Netlify (website hosting), Supabase (database) and Cloudinary (images).
        They process data only to provide their service to us.
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep contact messages for as long as we need them to answer you and keep a record of the conversation, and delete
        them sooner if you ask. Page-view and click counts contain no personal information and may be kept as statistics.
      </p>

      <h2>Your rights</h2>
      <p>Under the Data Privacy Act, you have the right to:</p>
      <ul>
        <li>be informed about how your personal information is used;</li>
        <li>access the personal information we hold about you;</li>
        <li>have inaccurate information corrected;</li>
        <li>object to processing, and ask us to erase or block your information;</li>
        <li>receive your information in a portable format; and</li>
        <li>lodge a complaint with the National Privacy Commission (privacy.gov.ph).</li>
      </ul>
      <p>
        To use any of these rights, <Link href="/contact">contact us</Link>. We may need to confirm who you are before
        acting on a request.
      </p>

      <h2>Children</h2>
      <p>ORLUNE is meant for adults. Please don’t send us personal information if you are under 18.</p>

      <h2>Changes</h2>
      <p>If we change how we handle information, we will update this page and the date at the top.</p>
    </LegalPage>
  );
}
