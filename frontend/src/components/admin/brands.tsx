"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { adminApi } from "@/lib/admin/client";
import type { Brand, Media } from "@/lib/admin/types";
import { SingleImageField, Thumbnail } from "./image-field";
import { Cell, FormActions, LoadRecord, ResourceTable, nullable, useDelete, useSave } from "./resource";
import { ConfirmButton, EmptyState, Field, LinkButton, Notice, PageHeader, Section, TextArea, TextInput } from "./ui";

export function BrandList() {
  const { notice, remove } = useDelete("/brands");

  return (
    <>
      <PageHeader
        title="Brands"
        description="Product makers. Assign products to a brand from the product form."
        actions={
          <LinkButton href="/admin/brands/new">
            <Plus className="size-4" aria-hidden />
            New brand
          </LinkButton>
        }
      />
      {notice && (
        <div className="mb-4">
          <Notice>{notice}</Notice>
        </div>
      )}
      <ResourceTable<Brand>
        endpoint="/brands"
        searchPlaceholder="Search brands"
        head={["", "Name", "Slug", "Products", ""]}
        empty={<EmptyState title="No brands yet" />}
        row={(brand, reload) => (
          <tr key={brand.id}>
            <Cell className="w-16">{brand.logo && <Thumbnail media={brand.logo} size={40} />}</Cell>
            <Cell>
              <Link href={`/admin/brands/${brand.id}`} className="font-medium hover:text-olive">
                {brand.name}
              </Link>
            </Cell>
            <Cell className="text-muted">{brand.slug}</Cell>
            <Cell>{brand.products_count}</Cell>
            <Cell className="text-right">
              <ConfirmButton label="Delete" confirmLabel="Delete brand" onConfirm={() => remove(brand.id, reload)} />
            </Cell>
          </tr>
        )}
      />
    </>
  );
}

export function EditBrand({ id }: { id: string }) {
  return <LoadRecord<Brand> path={`/brands/${id}`}>{(brand) => <BrandForm brand={brand} />}</LoadRecord>;
}

export function BrandForm({ brand }: { brand?: Brand }) {
  const router = useRouter();
  const { errors, failure, saving, save } = useSave();
  const [name, setName] = useState(brand?.name ?? "");
  const [slug, setSlug] = useState(brand?.slug ?? "");
  const [description, setDescription] = useState(brand?.description ?? "");
  const [logo, setLogo] = useState<Media | null>(brand?.logo ?? null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const payload = { name, slug: nullable(slug), description: nullable(description), logo_media_id: logo?.id ?? null };
    const saved = await save(() => (brand ? adminApi.put(`/brands/${brand.id}`, payload) : adminApi.post("/brands", payload)));
    if (saved) router.push("/admin/brands");
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <PageHeader title={brand ? `Edit ${brand.name}` : "New brand"} />
      <Section title="Details">
        <Field label="Name" htmlFor="name" error={errors.name}>
          <TextInput id="name" value={name} onChange={(e) => setName(e.target.value)} invalid={Boolean(errors.name)} required />
        </Field>
        <Field label="Slug" htmlFor="slug" error={errors.slug} hint="Leave empty to generate it from the name.">
          <TextInput id="slug" value={slug} onChange={(e) => setSlug(e.target.value)} invalid={Boolean(errors.slug)} />
        </Field>
        <Field label="Description" htmlFor="description" error={errors.description}>
          <TextArea id="description" value={description} onChange={(e) => setDescription(e.target.value)} invalid={Boolean(errors.description)} />
        </Field>
        <SingleImageField label="Logo" value={logo} onChange={setLogo} error={errors.logo_media_id} />
      </Section>
      <FormActions saving={saving} cancelHref="/admin/brands" failure={failure} />
    </form>
  );
}
