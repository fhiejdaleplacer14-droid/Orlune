import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ContactForm } from "@/components/contact/contact-form";
import { PageContainer, PageHeader } from "@/components/site/page-header";
import { getSettings } from "@/lib/api/public";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: "Send ORLUNE a question, a product suggestion or a correction.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <PageContainer>
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-20">
        <div>
          <PageHeader
            eyebrow="Contact"
            title="Write to us"
            description="Questions, product suggestions and corrections are all welcome. We read everything."
          />
          <p className="mt-6 text-sm leading-relaxed text-muted">
            We use your details only to reply. See our <Link href="/privacy" className="underline underline-offset-2">Privacy Policy</Link>.
          </p>
          <Suspense fallback={null}>
            <ContactEmail />
          </Suspense>
        </div>
        <ContactForm />
      </div>
    </PageContainer>
  );
}

/** The address from Settings, for people who prefer their own email app. */
async function ContactEmail() {
  const settings = await getSettings();
  const email = settings.status === "ok" ? settings.data.contact_email : null;
  if (!email) return null;

  return (
    <p className="mt-3 text-sm leading-relaxed text-muted">
      Prefer email? Write to{" "}
      <a href={`mailto:${email}`} className="text-charcoal underline underline-offset-2">
        {email}
      </a>
      .
    </p>
  );
}
