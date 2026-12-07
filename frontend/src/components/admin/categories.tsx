"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { adminApi } from "@/lib/admin/client";
import type { Category, Media } from "@/lib/admin/types";
import { SingleImageField } from "./image-field";
import { Cell, FormActions, LoadRecord, ResourceTable, nullable, useDelete, useSave } from "./resource";
import { Badge, ConfirmButton, EmptyState, Field, LinkButton, Notice, PageHeader, Section, Select, TextArea, TextInput } from "./ui";

export function CategoryList() {
  const { notice, remove } = useDelete("/categories");

  return (
    <>
      <PageHeader
        title="Categories"
        description="Group products and articles. A category in use can't be deleted until its content is moved."
        actions={
          <LinkButton href="/admin/categories/new">
            <Plus className="size-4" aria-hidden />
            New category
          </LinkButton>
        }
      />
      {notice && (
        <div className="mb-4">
          <Notice>{notice}</Notice>
        </div>
      )}
      <ResourceTable<Category>
        endpoint="/categories"
        searchPlaceholder="Search categories"
        head={["Name", "Slug", "Status", "Products", "Articles", ""]}
        empty={<EmptyState title="No categories yet">Create the first one to start adding products.</EmptyState>}
        row={(category, reload) => (
          <tr key={category.id}>
            <Cell>
              <Link href={`/admin/categories/${category.id}`} className="font-medium hover:text-olive">
                {category.name}
              </Link>
            </Cell>
            <Cell className="text-muted">{category.slug}</Cell>
            <Cell>
              <Badge value={category.status} />
            </Cell>
            <Cell>{category.products_count}</Cell>
            <Cell>{category.articles_count}</Cell>
            <Cell className="text-right">
              <ConfirmButton label="Delete" confirmLabel="Delete category" onConfirm={() => remove(category.id, reload)} />
            </Cell>
          </tr>
        )}
      />
    </>
  );
}

export function EditCategory({ id }: { id: string }) {
  return <LoadRecord<Category> path={`/categories/${id}`}>{(category) => <CategoryForm category={category} />}</LoadRecord>;
}

export function CategoryForm({ category }: { category?: Category }) {
  const router = useRouter();
  const { errors, failure, saving, save } = useSave();
  const [name, setName] = useState(category?.name ?? "");
  const [slug, setSlug] = useState(category?.slug ?? "");
  const [description, setDescription] = useState(category?.description ?? "");
  const [status, setStatus] = useState(category?.status ?? "active");
  const [image, setImage] = useState<Media | null>(category?.image ?? null);
  const [metaTitle, setMetaTitle] = useState(category?.meta_title ?? "");
  const [metaDescription, setMetaDescription] = useState(category?.meta_description ?? "");

  async function submit(event: FormEvent) {
    event.preventDefault();
    const payload = {
      name,
      slug: nullable(slug),
      description: nullable(description),
      status,
      image_media_id: image?.id ?? null,
      meta_title: nullable(metaTitle),
      meta_description: nullable(metaDescription),
    };
    const saved = await save(() =>
      category ? adminApi.put(`/categories/${category.id}`, payload) : adminApi.post("/categories", payload),
    );
    if (saved) router.push("/admin/categories");
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <PageHeader title={category ? `Edit ${category.name}` : "New category"} />
      <Section title="Details">
        <Field label="Name" htmlFor="name" error={errors.name}>
          <TextInput id="name" value={name} onChange={(e) => setName(e.target.value)} invalid={Boolean(errors.name)} required />
        </Field>
        <Field label="Slug" htmlFor="slug" error={errors.slug} hint="Used in the URL. Leave empty to generate it from the name.">
          <TextInput id="slug" value={slug} onChange={(e) => setSlug(e.target.value)} invalid={Boolean(errors.slug)} />
        </Field>
        <Field label="Description" htmlFor="description" error={errors.description}>
          <TextArea id="description" value={description} onChange={(e) => setDescription(e.target.value)} invalid={Boolean(errors.description)} />
        </Field>
        <Field label="Status" htmlFor="status" error={errors.status} hint="Hidden categories stay out of the public site.">
          <Select id="status" value={status} onChange={(e) => setStatus(e.target.value as Category["status"])}>
            <option value="active">Active</option>
            <option value="hidden">Hidden</option>
          </Select>
        </Field>
        <SingleImageField label="Category image" value={image} onChange={setImage} error={errors.image_media_id} />
      </Section>
      <Section title="Search engines" description="Optional. Defaults come from the name and description.">
        <Field label="Meta title" htmlFor="meta_title" error={errors.meta_title}>
          <TextInput id="meta_title" value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} invalid={Boolean(errors.meta_title)} />
        </Field>
        <Field label="Meta description" htmlFor="meta_description" error={errors.meta_description} hint="Up to 320 characters.">
          <TextArea
            id="meta_description"
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value)}
            invalid={Boolean(errors.meta_description)}
          />
        </Field>
      </Section>
      <FormActions saving={saving} cancelHref="/admin/categories" failure={failure} />
    </form>
  );
}
