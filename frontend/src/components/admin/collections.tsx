"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { adminApi } from "@/lib/admin/client";
import type { Collection, Media, PickedProduct, PublishStatus } from "@/lib/admin/types";
import { SingleImageField, Thumbnail } from "./image-field";
import { ProductPicker } from "./product-picker";
import { Cell, FormActions, LoadRecord, ResourceTable, nullable, useDelete, useSave } from "./resource";
import { Badge, Button, ConfirmButton, EmptyState, Field, LinkButton, Notice, PageHeader, Section, Select, TextArea, TextInput } from "./ui";

const statusFilters: { value: "" | PublishStatus; label: string }[] = [
  { value: "", label: "All" },
  { value: "draft", label: "Drafts" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
];

export function CollectionList() {
  const [status, setStatus] = useState<"" | PublishStatus>("");
  const { notice, remove } = useDelete("/collections");

  return (
    <>
      <PageHeader
        title="Collections"
        description="Curated edits of products, like “Linen for summer”. Up to four can be featured on the homepage from Settings."
        actions={
          <LinkButton href="/admin/collections/new">
            <Plus className="size-4" aria-hidden />
            New collection
          </LinkButton>
        }
      />
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {statusFilters.map((filter) => (
          <Button
            key={filter.value}
            type="button"
            variant={status === filter.value ? "primary" : "secondary"}
            aria-pressed={status === filter.value}
            onClick={() => setStatus(filter.value)}
          >
            {filter.label}
          </Button>
        ))}
      </div>
      {notice && (
        <div className="mb-4">
          <Notice>{notice}</Notice>
        </div>
      )}
      <ResourceTable<Collection>
        endpoint="/collections"
        filters={status ? `&status=${status}` : ""}
        searchPlaceholder="Search collections"
        head={["", "Name", "Products", "Status", ""]}
        empty={
          <EmptyState title="No collections yet">
            <Link href="/admin/collections/new" className="underline underline-offset-2">
              Create the first one
            </Link>
          </EmptyState>
        }
        row={(collection, reload) => (
          <tr key={collection.id}>
            <Cell className="w-16">{collection.cover && <Thumbnail media={collection.cover} size={40} />}</Cell>
            <Cell>
              <Link href={`/admin/collections/${collection.id}`} className="font-medium hover:text-olive">
                {collection.name}
              </Link>
            </Cell>
            <Cell>{collection.products_count ?? 0}</Cell>
            <Cell>
              <Badge value={collection.status === "published" && collection.is_live ? "live" : collection.status} />
            </Cell>
            <Cell className="text-right">
              <ConfirmButton label="Delete" confirmLabel="Delete collection" onConfirm={() => remove(collection.id, reload)} />
            </Cell>
          </tr>
        )}
      />
    </>
  );
}

export function EditCollection({ id }: { id: string }) {
  return <LoadRecord<Collection> path={`/collections/${id}`}>{(collection) => <CollectionForm collection={collection} />}</LoadRecord>;
}

export function CollectionForm({ collection }: { collection?: Collection }) {
  const router = useRouter();
  const { errors, failure, saving, save } = useSave();
  const [saved, setSaved] = useState<Collection | null>(null);
  const current = saved ?? collection;

  const [name, setName] = useState(collection?.name ?? "");
  const [slug, setSlug] = useState(collection?.slug ?? "");
  const [description, setDescription] = useState(collection?.description ?? "");
  const [cover, setCover] = useState<Media | null>(collection?.cover ?? null);
  const [products, setProducts] = useState<PickedProduct[]>(collection?.products ?? []);
  const [status, setStatus] = useState<PublishStatus>(collection?.status ?? "draft");
  const [metaTitle, setMetaTitle] = useState(collection?.meta_title ?? "");
  const [metaDescription, setMetaDescription] = useState(collection?.meta_description ?? "");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaved(null);
    const payload = {
      name,
      slug: nullable(slug),
      description: nullable(description),
      cover_media_id: cover?.id ?? null,
      products: products.map((product) => product.id),
      status,
      meta_title: nullable(metaTitle),
      meta_description: nullable(metaDescription),
    };

    const result = await save(() =>
      collection
        ? adminApi.put<{ data: Collection }>(`/collections/${collection.id}`, payload)
        : adminApi.post<{ data: Collection }>("/collections", payload),
    );
    if (!result) return;

    if (collection) setSaved(result.data);
    else router.push(`/admin/collections/${result.data.id}`);
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <PageHeader
        title={collection ? collection.name : "New collection"}
        description={current ? `Last saved ${new Date(current.updated_at).toLocaleString()}` : undefined}
        actions={current && <Badge value={current.status === "published" && current.is_live ? "live" : current.status} />}
      />

      <Section title="Basics">
        <Field label="Name" htmlFor="name" error={errors.name}>
          <TextInput id="name" value={name} onChange={(e) => setName(e.target.value)} invalid={Boolean(errors.name)} />
        </Field>
        <Field label="Slug" htmlFor="slug" error={errors.slug} hint="Used in the URL. Leave empty to generate it from the name.">
          <TextInput id="slug" value={slug} onChange={(e) => setSlug(e.target.value)} invalid={Boolean(errors.slug)} />
        </Field>
        <Field label="Description" htmlFor="description" error={errors.description} hint="Optional: a line or two on what ties these pieces together.">
          <TextArea id="description" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} invalid={Boolean(errors.description)} />
        </Field>
        <Field label="Status" htmlFor="status" error={errors.status} hint="Published collections appear on the site straight away.">
          <Select id="status" value={status} onChange={(e) => setStatus(e.target.value as PublishStatus)}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </Select>
        </Field>
      </Section>

      <Section title="Products" description="Shown in this order. The highest-rated pieces are good first picks.">
        <ProductPicker value={products} onChange={setProducts} max={100} errors={errors} />
      </Section>

      <Section title="Cover image">
        <SingleImageField label="Cover" value={cover} onChange={setCover} error={errors.cover_media_id} />
      </Section>

      <Section title="Search engines" description="Optional. Defaults come from the name and description.">
        <Field label="Meta title" htmlFor="meta_title" error={errors.meta_title}>
          <TextInput id="meta_title" value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} invalid={Boolean(errors.meta_title)} />
        </Field>
        <Field label="Meta description" htmlFor="meta_description" error={errors.meta_description} hint="Up to 320 characters.">
          <TextArea id="meta_description" value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} invalid={Boolean(errors.meta_description)} />
        </Field>
      </Section>

      <FormActions saving={saving} cancelHref="/admin/collections" failure={failure} saved={Boolean(saved)} />
    </form>
  );
}
