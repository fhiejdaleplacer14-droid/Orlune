"use client";

import { useState, type FormEvent } from "react";
import { adminApi } from "@/lib/admin/client";
import { SOCIAL_NETWORKS, type Article, type Collection, type Paginated, type Settings, type SocialNetwork } from "@/lib/admin/types";
import { useAdminQuery } from "@/lib/admin/use-admin-query";
import { FormActions, LoadRecord, nullable, useSave } from "./resource";
import { Field, PageHeader, Section, Select, TextArea, TextInput } from "./ui";

const NETWORK_LABELS: Record<SocialNetwork, string> = {
  instagram: "Instagram",
  pinterest: "Pinterest",
  tiktok: "TikTok",
  facebook: "Facebook",
  youtube: "YouTube",
};

export function SettingsView() {
  return <LoadRecord<Settings> path="/settings">{(settings) => <SettingsForm settings={settings} />}</LoadRecord>;
}

function SettingsForm({ settings }: { settings: Settings }) {
  const { errors, failure, saving, save } = useSave();
  const [saved, setSaved] = useState(false);
  const articles = useAdminQuery<Paginated<Article>>("/articles?status=published&per_page=100");
  const collections = useAdminQuery<Paginated<Collection>>("/collections?status=published&per_page=100");

  const [siteName, setSiteName] = useState(settings.site_name);
  const [tagline, setTagline] = useState(settings.tagline ?? "");
  const [contactEmail, setContactEmail] = useState(settings.contact_email ?? "");
  const [social, setSocial] = useState<Record<SocialNetwork, string>>(
    Object.fromEntries(SOCIAL_NETWORKS.map((network) => [network, settings.social_links?.[network] ?? ""])) as Record<SocialNetwork, string>,
  );
  const [seoTitle, setSeoTitle] = useState(settings.default_seo.title);
  const [seoDescription, setSeoDescription] = useState(settings.default_seo.description);
  const [disclosure, setDisclosure] = useState(settings.affiliate_disclosure);
  const [amazonDisclosure, setAmazonDisclosure] = useState(settings.amazon_associates_disclosure ?? "");
  const [featuredArticle, setFeaturedArticle] = useState(settings.home_featured_article_id ? String(settings.home_featured_article_id) : "");
  const [featuredCollections, setFeaturedCollections] = useState<number[]>(settings.home_featured_collection_ids);

  function toggleCollection(id: number) {
    setFeaturedCollections((ids) => (ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id]));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaved(false);
    const result = await save(() =>
      adminApi.put<{ data: Settings }>("/settings", {
        site_name: siteName,
        tagline: nullable(tagline),
        contact_email: nullable(contactEmail),
        social_links: Object.fromEntries(SOCIAL_NETWORKS.map((network) => [network, nullable(social[network])])),
        default_seo: { title: seoTitle, description: seoDescription },
        affiliate_disclosure: disclosure,
        amazon_associates_disclosure: nullable(amazonDisclosure),
        home_featured_article_id: featuredArticle ? Number(featuredArticle) : null,
        home_featured_collection_ids: featuredCollections,
      }),
    );
    if (result) setSaved(true);
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <PageHeader title="Settings" description="Site-wide text and homepage picks. Changes show on the site within a few seconds of saving." />

      <Section title="Site">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Site name" htmlFor="site_name" error={errors.site_name}>
            <TextInput id="site_name" value={siteName} onChange={(e) => setSiteName(e.target.value)} invalid={Boolean(errors.site_name)} />
          </Field>
          <Field label="Contact email" htmlFor="contact_email" error={errors.contact_email} hint="Optional. Shown on the contact page.">
            <TextInput id="contact_email" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} invalid={Boolean(errors.contact_email)} />
          </Field>
        </div>
        <Field label="Tagline" htmlFor="tagline" error={errors.tagline} hint="Optional. Shown in the footer.">
          <TextInput id="tagline" maxLength={120} value={tagline} onChange={(e) => setTagline(e.target.value)} invalid={Boolean(errors.tagline)} />
        </Field>
      </Section>

      <Section title="Homepage" description="What leads the homepage. Leave empty to show the newest.">
        <Field label="Featured article" htmlFor="home_featured_article_id" error={errors.home_featured_article_id}>
          <Select id="home_featured_article_id" value={featuredArticle} onChange={(e) => setFeaturedArticle(e.target.value)}>
            <option value="">Newest published article</option>
            {articles.status === "success" &&
              articles.data.data.map((article) => (
                <option key={article.id} value={article.id}>
                  {article.title}
                </option>
              ))}
          </Select>
        </Field>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-sm font-medium">Featured collections</legend>
          <p className="text-xs text-muted">Up to 4, in the order you tick them. {featuredCollections.length}/4 chosen.</p>
          {errors.home_featured_collection_ids && <p className="text-xs text-red-800">{errors.home_featured_collection_ids}</p>}
          {collections.status === "success" && collections.data.data.length === 0 && (
            <p className="text-sm text-muted">No published collections yet.</p>
          )}
          {collections.status === "success" && (
            <ul className="grid gap-2 sm:grid-cols-2">
              {collections.data.data.map((collection) => {
                const position = featuredCollections.indexOf(collection.id);
                const checked = position !== -1;
                return (
                  <li key={collection.id}>
                    <label className="flex cursor-pointer items-center gap-3 rounded-md border border-line px-3 py-2 text-sm has-checked:border-olive has-checked:bg-beige/50">
                      <input
                        type="checkbox"
                        className="size-4 accent-olive"
                        checked={checked}
                        disabled={!checked && featuredCollections.length >= 4}
                        onChange={() => toggleCollection(collection.id)}
                      />
                      <span className="flex-1">{collection.name}</span>
                      {checked && <span className="text-xs text-muted">#{position + 1}</span>}
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </fieldset>
      </Section>

      <Section title="Social links" description="Full https:// addresses. Empty ones are hidden in the footer.">
        <div className="grid gap-5 sm:grid-cols-2">
          {SOCIAL_NETWORKS.map((network) => (
            <Field key={network} label={NETWORK_LABELS[network]} htmlFor={`social-${network}`} error={errors[`social_links.${network}`]}>
              <TextInput
                id={`social-${network}`}
                type="url"
                placeholder="https://"
                value={social[network]}
                onChange={(e) => setSocial((links) => ({ ...links, [network]: e.target.value }))}
                invalid={Boolean(errors[`social_links.${network}`])}
              />
            </Field>
          ))}
        </div>
      </Section>

      <Section title="Search engines" description="Used for pages that don't set their own, like the homepage.">
        <Field label="Default title" htmlFor="default_seo_title" error={errors["default_seo.title"]} hint={`${seoTitle.length}/70 characters.`}>
          <TextInput id="default_seo_title" maxLength={70} value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} invalid={Boolean(errors["default_seo.title"])} />
        </Field>
        <Field label="Default description" htmlFor="default_seo_description" error={errors["default_seo.description"]} hint={`${seoDescription.length}/160 characters.`}>
          <TextArea
            id="default_seo_description"
            maxLength={160}
            value={seoDescription}
            onChange={(e) => setSeoDescription(e.target.value)}
            invalid={Boolean(errors["default_seo.description"])}
          />
        </Field>
      </Section>

      <Section title="Disclosures" description="Required by the FTC and affiliate programs. Shown near every buy button and on articles with affiliate links.">
        <Field label="Affiliate disclosure" htmlFor="affiliate_disclosure" error={errors.affiliate_disclosure} hint={`${disclosure.length}/500 characters.`}>
          <TextArea id="affiliate_disclosure" maxLength={500} value={disclosure} onChange={(e) => setDisclosure(e.target.value)} invalid={Boolean(errors.affiliate_disclosure)} />
        </Field>
        <Field
          label="Amazon Associates statement"
          htmlFor="amazon_associates_disclosure"
          error={errors.amazon_associates_disclosure}
          hint="Only needed once you join Amazon Associates."
        >
          <TextArea
            id="amazon_associates_disclosure"
            maxLength={500}
            value={amazonDisclosure}
            onChange={(e) => setAmazonDisclosure(e.target.value)}
            invalid={Boolean(errors.amazon_associates_disclosure)}
          />
        </Field>
      </Section>

      <FormActions saving={saving} cancelHref="/admin" failure={failure} saved={saved} />
    </form>
  );
}
