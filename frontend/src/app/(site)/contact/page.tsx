import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact/contact-form";
import { PageContainer, PageHeader } from "@/components/site/page-header";

export const metadata: Metadata = {
  title: "Contact",
  description: "Send ORLUNE a question, a product suggestion or a correction.",
  alternates: { canonical: "/contact" },
};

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
        </div>
        <ContactForm />
      </div>
    </PageContainer>
  );
}
