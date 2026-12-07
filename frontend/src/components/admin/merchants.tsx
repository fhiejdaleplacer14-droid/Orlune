"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { adminApi } from "@/lib/admin/client";
import type { ActiveStatus, Media, Merchant } from "@/lib/admin/types";
import { SingleImageField } from "./image-field";
import { Cell, FormActions, LoadRecord, ResourceTable, nullable, useDelete, useSave } from "./resource";
import { Badge, ConfirmButton, EmptyState, Field, LinkButton, Notice, PageHeader, Section, Select, TextInput } from "./ui";

export function MerchantList() {
  const { notice, remove } = useDelete("/merchants");

  return (
    <>
      <PageHeader
        title="Merchants"
        description="Marketplaces and shops you link to. Setting a merchant inactive switches off all its links."
        actions={
          <LinkButton href="/admin/merchants/new">
            <Plus className="size-4" aria-hidden />
            New merchant
          </LinkButton>
        }
      />
      {notice && (
        <div className="mb-4">
          <Notice>{notice}</Notice>
        </div>
      )}
      <ResourceTable<Merchant>
        endpoint="/merchants"
        searchPlaceholder="Search merchants"
        head={["Name", "Website", "Status", "Programs", ""]}
        empty={<EmptyState title="No merchants yet">Add a merchant, then an affiliate program for it.</EmptyState>}
        row={(merchant, reload) => (
          <tr key={merchant.id}>
            <Cell>
              <Link href={`/admin/merchants/${merchant.id}`} className="font-medium hover:text-olive">
                {merchant.name}
              </Link>
            </Cell>
            <Cell className="text-muted">{merchant.website_url}</Cell>
            <Cell>
              <Badge value={merchant.status} />
            </Cell>
            <Cell>{merchant.affiliate_programs_count}</Cell>
            <Cell className="text-right">
              <ConfirmButton label="Delete" confirmLabel="Delete merchant" onConfirm={() => remove(merchant.id, reload)} />
            </Cell>
          </tr>
        )}
      />
    </>
  );
}

export function EditMerchant({ id }: { id: string }) {
  return <LoadRecord<Merchant> path={`/merchants/${id}`}>{(merchant) => <MerchantForm merchant={merchant} />}</LoadRecord>;
}

export function MerchantForm({ merchant }: { merchant?: Merchant }) {
  const router = useRouter();
  const { errors, failure, saving, save } = useSave();
  const [name, setName] = useState(merchant?.name ?? "");
  const [slug, setSlug] = useState(merchant?.slug ?? "");
  const [websiteUrl, setWebsiteUrl] = useState(merchant?.website_url ?? "");
  const [status, setStatus] = useState<ActiveStatus>(merchant?.status ?? "active");
  const [logo, setLogo] = useState<Media | null>(merchant?.logo ?? null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const payload = { name, slug: nullable(slug), website_url: websiteUrl, status, logo_media_id: logo?.id ?? null };
    const saved = await save(() =>
      merchant ? adminApi.put(`/merchants/${merchant.id}`, payload) : adminApi.post("/merchants", payload),
    );
    if (saved) router.push("/admin/merchants");
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <PageHeader title={merchant ? `Edit ${merchant.name}` : "New merchant"} />
      <Section title="Details">
        <Field label="Name" htmlFor="name" error={errors.name}>
          <TextInput id="name" value={name} onChange={(e) => setName(e.target.value)} invalid={Boolean(errors.name)} required />
        </Field>
        <Field label="Slug" htmlFor="slug" error={errors.slug} hint="Leave empty to generate it from the name.">
          <TextInput id="slug" value={slug} onChange={(e) => setSlug(e.target.value)} invalid={Boolean(errors.slug)} />
        </Field>
        <Field label="Website" htmlFor="website_url" error={errors.website_url} hint="Must start with https://">
          <TextInput
            id="website_url"
            type="url"
            placeholder="https://"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            invalid={Boolean(errors.website_url)}
            required
          />
        </Field>
        <Field label="Status" htmlFor="status" error={errors.status}>
          <Select id="status" value={status} onChange={(e) => setStatus(e.target.value as ActiveStatus)}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>
        </Field>
        <SingleImageField label="Logo" value={logo} onChange={setLogo} error={errors.logo_media_id} />
      </Section>
      <FormActions saving={saving} cancelHref="/admin/merchants" failure={failure} />
    </form>
  );
}
