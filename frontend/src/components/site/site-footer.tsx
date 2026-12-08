import Link from "next/link";
import { Suspense } from "react";
import { companyNav, legalNav, siteConfig, type NavItem } from "@/config/site";
import { getCategories, getSettings } from "@/lib/api/public";
import { Wordmark } from "./wordmark";

const linkClass = "text-sm text-muted transition-colors duration-150 hover:text-charcoal";

function LinkColumn({ title, items }: { title: string; items: NavItem[] }) {
  return (
    <div>
      <h2 className="text-xs font-medium tracking-[0.2em] text-charcoal uppercase">{title}</h2>
      <ul className="mt-4 space-y-2.5">
        {items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className={linkClass}>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

async function CategoryColumn() {
  const categories = await getCategories();
  const items: NavItem[] =
    categories.status === "ok"
      ? categories.data.map((category) => ({ label: category.name, href: `/categories/${category.slug}` }))
      : [];

  return <LinkColumn title="Shop by category" items={[{ label: "Shop the edit", href: "/explore" }, ...items]} />;
}

async function Disclosure() {
  const settings = await getSettings();
  const amazon =
    (settings.status === "ok" && settings.data.amazon_associates_disclosure) || siteConfig.amazonDisclosureFallback;
  const general = settings.status === "ok" ? settings.data.affiliate_disclosure : null;

  return (
    <p className="max-w-2xl text-xs leading-relaxed text-muted">
      {general && <>{general} </>}
      {amazon}{" "}
      <Link href="/affiliate-disclosure" className="underline underline-offset-2 hover:text-charcoal">
        How we earn
      </Link>
    </p>
  );
}

const SOCIAL_LABELS: Record<string, string> = {
  instagram: "Instagram",
  pinterest: "Pinterest",
  tiktok: "TikTok",
  facebook: "Facebook",
  youtube: "YouTube",
};

function BrandText({ tagline }: { tagline: string }) {
  return (
    <>
      <p className="mt-3 max-w-xs text-sm text-muted">{tagline}</p>
      <p className="mt-1 max-w-xs text-sm text-muted">A journal of outfit ideas and the pieces worth owning.</p>
    </>
  );
}

/** Tagline and social links from Settings; the built-in tagline if they can't be loaded. */
async function BrandColumn() {
  const settings = await getSettings();
  const tagline = (settings.status === "ok" && settings.data.tagline) || siteConfig.tagline;
  const social = settings.status === "ok" ? Object.entries(settings.data.social_links ?? {}).filter(([network, url]) => SOCIAL_LABELS[network] && url) : [];

  return (
    <>
      <BrandText tagline={tagline} />
      {social.length > 0 && (
        <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-2" aria-label="ORLUNE elsewhere">
          {social.map(([network, url]) => (
            <li key={network}>
              <a href={url} target="_blank" rel="noopener me" className={linkClass}>
                {SOCIAL_LABELS[network]}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line bg-beige">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Wordmark className="text-xl" />
          <Suspense fallback={<BrandText tagline={siteConfig.tagline} />}>
            <BrandColumn />
          </Suspense>
        </div>
        <Suspense fallback={<LinkColumn title="Shop by category" items={[{ label: "Shop the edit", href: "/explore" }]} />}>
          <CategoryColumn />
        </Suspense>
        <LinkColumn title="ORLUNE" items={companyNav} />
        <LinkColumn title="Legal" items={legalNav} />
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-6 sm:px-8">
          <Suspense fallback={<p className="text-xs text-muted">{siteConfig.amazonDisclosureFallback}</p>}>
            <Disclosure />
          </Suspense>
          <p className="text-xs text-muted">© {siteConfig.name}. Independent style recommendations.</p>
        </div>
      </div>
    </footer>
  );
}
