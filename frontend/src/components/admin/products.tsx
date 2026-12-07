"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, Trash2, X } from "lucide-react";
import { adminApi } from "@/lib/admin/client";
import type { Brand, Category, Media, Paginated, Product, PublishStatus, Specification } from "@/lib/admin/types";
import { useAdminQuery } from "@/lib/admin/use-admin-query";
import { AffiliateLinksPanel } from "./affiliate-links";
import { useAdminSession } from "./admin-session";
import { ImageChooser, Thumbnail } from "./image-field";
import { Cell, FormActions, LoadRecord, ResourceTable, nullable, useDelete, useSave } from "./resource";
import { Badge, Button, ConfirmButton, EmptyState, Field, LinkButton, Notice, PageHeader, Section, Select, TextArea, TextInput } from "./ui";

const statusFilters: { value: "" | PublishStatus; label: string }[] = [
  { value: "", label: "All statuses" },
  { value: "draft", label: "Drafts" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
];

/** "Live" when visible on the site; "Scheduled" when published for a future date. */
function publicState(product: Product): string {
  if (product.status !== "published") return product.status;
  return product.is_live ? "live" : "scheduled";
}

export function ProductList() {
  const [status, setStatus] = useState<"" | PublishStatus>("");
  const { notice, remove } = useDelete("/products");

  return (
    <>
      <PageHeader
        title="Products"
        description="Drafts stay private. Products with clicks or used in content can be archived, not deleted."
        actions={
          <LinkButton href="/admin/products/new">
            <Plus className="size-4" aria-hidden />
            New product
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
      <ResourceTable<Product>
        endpoint="/products"
        filters={status ? `&status=${status}` : ""}
        searchPlaceholder="Search products"
        head={["", "Name", "Category", "Status", "Links", ""]}
        empty={<EmptyState title="No products here yet" />}
        row={(product, reload) => (
          <tr key={product.id}>
            <Cell className="w-16">{product.images?.[0] && <Thumbnail media={product.images[0].media} size={40} />}</Cell>
            <Cell>
              <Link href={`/admin/products/${product.id}`} className="font-medium hover:text-olive">
                {product.name}
              </Link>
              <p className="text-xs text-muted">{product.brand?.name ?? "No brand"}</p>
            </Cell>
            <Cell>{product.category?.name}</Cell>
            <Cell>
              <Badge value={publicState(product)} />
            </Cell>
            <Cell>{product.affiliate_links_count}</Cell>
            <Cell className="text-right">
              <ConfirmButton label="Delete" confirmLabel="Delete product" onConfirm={() => remove(product.id, reload)} />
            </Cell>
          </tr>
        )}
      />
    </>
  );
}

export function EditProduct({ id }: { id: string }) {
  const { isAdmin } = useAdminSession();

  return (
    <LoadRecord<Product> path={`/products/${id}`}>
      {(product) => (
        <div className="flex flex-col gap-6">
          <ProductForm product={product} />
          {isAdmin ? (
            <AffiliateLinksPanel productId={product.id} />
          ) : (
            <Notice tone="success">Affiliate links for this product are managed by an admin.</Notice>
          )}
        </div>
      )}
    </LoadRecord>
  );
}

type GalleryItem = { media: Media; alt_text: string };
type SpecRow = Specification & { key: string };
type TextRow = { key: string; text: string };

const rowKey = () => crypto.randomUUID();

/** ISO timestamp → value for <input type="datetime-local"> in the browser's time zone. */
function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const categories = useAdminQuery<Paginated<Category>>("/categories?per_page=100");
  const brands = useAdminQuery<Paginated<Brand>>("/brands?per_page=100");
  const { errors, failure, saving, save } = useSave();
  const [saved, setSaved] = useState(false);

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [categoryId, setCategoryId] = useState(product ? String(product.category_id) : "");
  const [brandId, setBrandId] = useState(product?.brand_id ? String(product.brand_id) : "");
  const [shortDescription, setShortDescription] = useState(product?.short_description ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [review, setReview] = useState(product?.editorial_review ?? "");
  const [rating, setRating] = useState(product?.rating ? String(product.rating) : "");
  const [specs, setSpecs] = useState<SpecRow[]>((product?.specifications ?? []).map((spec) => ({ ...spec, key: rowKey() })));
  const [pros, setPros] = useState<TextRow[]>((product?.pros ?? []).map((text) => ({ key: rowKey(), text })));
  const [cons, setCons] = useState<TextRow[]>((product?.cons ?? []).map((text) => ({ key: rowKey(), text })));
  const [gallery, setGallery] = useState<GalleryItem[]>(
    (product?.images ?? []).map((image) => ({ media: image.media, alt_text: image.alt_text ?? "" })),
  );
  const [galleryNotice, setGalleryNotice] = useState<string | null>(null);
  const [status, setStatus] = useState<PublishStatus>(product?.status ?? "draft");
  const [publishedAt, setPublishedAt] = useState(toLocalInput(product?.published_at ?? null));
  const [metaTitle, setMetaTitle] = useState(product?.meta_title ?? "");
  const [metaDescription, setMetaDescription] = useState(product?.meta_description ?? "");

  function addImage(media: Media) {
    if (gallery.some((item) => item.media.id === media.id)) {
      setGalleryNotice("That image is already in the gallery.");
      return;
    }
    setGalleryNotice(null);
    setGallery((items) => [...items, { media, alt_text: media.alt_text ?? "" }]);
  }

  function moveImage(index: number, offset: -1 | 1) {
    setGallery((items) => {
      const next = [...items];
      [next[index], next[index + offset]] = [next[index + offset], next[index]];
      return next;
    });
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaved(false);
    const payload = {
      name,
      slug: nullable(slug),
      category_id: categoryId ? Number(categoryId) : null,
      brand_id: brandId ? Number(brandId) : null,
      short_description: shortDescription,
      description,
      editorial_review: nullable(review),
      rating: rating ? Number(rating) : null,
      specifications: specs.map(({ label, value }) => ({ label, value })),
      pros: pros.map((row) => row.text),
      cons: cons.map((row) => row.text),
      images: gallery.map((item) => ({ media_id: item.media.id, alt_text: nullable(item.alt_text) })),
      status,
      published_at: publishedAt ? new Date(publishedAt).toISOString() : null,
      meta_title: nullable(metaTitle),
      meta_description: nullable(metaDescription),
    };

    const result = await save(() =>
      product
        ? adminApi.put<{ data: Product }>(`/products/${product.id}`, payload)
        : adminApi.post<{ data: Product }>("/products", payload),
    );
    if (!result) return;

    if (product) {
      setSaved(true);
      setPublishedAt(toLocalInput(result.data.published_at));
    } else {
      // Straight to the edit screen, where affiliate links can be added.
      router.push(`/admin/products/${result.data.id}`);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <PageHeader
        title={product ? product.name : "New product"}
        description={product ? `Last updated ${new Date(product.updated_at).toLocaleString()}` : undefined}
        actions={product && <Badge value={publicState(product)} />}
      />

      <Section title="Basics">
        <Field label="Name" htmlFor="name" error={errors.name}>
          <TextInput id="name" value={name} onChange={(e) => setName(e.target.value)} invalid={Boolean(errors.name)} />
        </Field>
        <Field label="Slug" htmlFor="slug" error={errors.slug} hint="Used in the product URL. Leave empty to generate it from the name.">
          <TextInput id="slug" value={slug} onChange={(e) => setSlug(e.target.value)} invalid={Boolean(errors.slug)} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Category" htmlFor="category_id" error={errors.category_id}>
            <Select id="category_id" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} invalid={Boolean(errors.category_id)}>
              <option value="">Choose a category…</option>
              {categories.status === "success" &&
                categories.data.data.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
            </Select>
          </Field>
          <Field label="Brand" htmlFor="brand_id" error={errors.brand_id}>
            <Select id="brand_id" value={brandId} onChange={(e) => setBrandId(e.target.value)} invalid={Boolean(errors.brand_id)}>
              <option value="">No brand</option>
              {brands.status === "success" &&
                brands.data.data.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
            </Select>
          </Field>
        </div>
        <Field label="Short description" htmlFor="short_description" error={errors.short_description} hint={`${shortDescription.length}/300 characters, shown on product cards.`}>
          <TextArea
            id="short_description"
            value={shortDescription}
            maxLength={300}
            onChange={(e) => setShortDescription(e.target.value)}
            invalid={Boolean(errors.short_description)}
          />
        </Field>
        <Field label="Description" htmlFor="description" error={errors.description}>
          <TextArea id="description" rows={8} value={description} onChange={(e) => setDescription(e.target.value)} invalid={Boolean(errors.description)} />
        </Field>
        <Field label="Editorial review" htmlFor="editorial_review" error={errors.editorial_review} hint="Optional: ORLUNE's own take.">
          <TextArea id="editorial_review" rows={6} value={review} onChange={(e) => setReview(e.target.value)} invalid={Boolean(errors.editorial_review)} />
        </Field>
        <Field label="Rating" htmlFor="rating" error={errors.rating} hint="Optional, a whole number from 1 to 10.">
          <TextInput id="rating" type="number" min={1} max={10} step={1} value={rating} onChange={(e) => setRating(e.target.value)} invalid={Boolean(errors.rating)} />
        </Field>
      </Section>

      <Section title="Gallery" description="The first image is the cover. Every image needs alt text for accessibility.">
        {errors.images && <Notice>{errors.images}</Notice>}
        {galleryNotice && <Notice>{galleryNotice}</Notice>}
        {gallery.length === 0 && <p className="text-sm text-muted">No images yet.</p>}
        <ol className="flex flex-col gap-3">
          {gallery.map((item, index) => (
            <li key={item.media.id} className="flex flex-wrap items-center gap-4 rounded-md border border-line p-3">
              <Thumbnail media={item.media} size={72} />
              <div className="min-w-48 flex-1">
                <Field label={index === 0 ? "Alt text (cover)" : "Alt text"} htmlFor={`alt-${item.media.id}`} error={errors[`images.${index}.alt_text`] ?? errors[`images.${index}.media_id`]}>
                  <TextInput
                    id={`alt-${item.media.id}`}
                    value={item.alt_text}
                    onChange={(e) =>
                      setGallery((items) => items.map((it, i) => (i === index ? { ...it, alt_text: e.target.value } : it)))
                    }
                  />
                </Field>
              </div>
              <div className="flex gap-1">
                <Button type="button" variant="secondary" aria-label="Move up" disabled={index === 0} onClick={() => moveImage(index, -1)}>
                  <ArrowUp className="size-4" aria-hidden />
                </Button>
                <Button type="button" variant="secondary" aria-label="Move down" disabled={index === gallery.length - 1} onClick={() => moveImage(index, 1)}>
                  <ArrowDown className="size-4" aria-hidden />
                </Button>
                <Button type="button" variant="secondary" aria-label="Remove from gallery" onClick={() => setGallery((items) => items.filter((_, i) => i !== index))}>
                  <X className="size-4" aria-hidden />
                </Button>
              </div>
            </li>
          ))}
        </ol>
        <ImageChooser onSelect={addImage} />
      </Section>

      <Section title="Specifications" description="Label and value pairs, e.g. Material: Linen.">
        {specs.map((spec, index) => (
          <div key={spec.key} className="flex items-end gap-3">
            <Field label="Label" htmlFor={`spec-label-${spec.key}`} error={errors[`specifications.${index}.label`]}>
              <TextInput
                id={`spec-label-${spec.key}`}
                value={spec.label}
                onChange={(e) => setSpecs((rows) => rows.map((r) => (r.key === spec.key ? { ...r, label: e.target.value } : r)))}
              />
            </Field>
            <Field label="Value" htmlFor={`spec-value-${spec.key}`} error={errors[`specifications.${index}.value`]}>
              <TextInput
                id={`spec-value-${spec.key}`}
                value={spec.value}
                onChange={(e) => setSpecs((rows) => rows.map((r) => (r.key === spec.key ? { ...r, value: e.target.value } : r)))}
              />
            </Field>
            <Button type="button" variant="secondary" aria-label="Remove specification" onClick={() => setSpecs((rows) => rows.filter((r) => r.key !== spec.key))}>
              <Trash2 className="size-4" aria-hidden />
            </Button>
          </div>
        ))}
        <div>
          <Button type="button" variant="secondary" onClick={() => setSpecs((rows) => [...rows, { key: rowKey(), label: "", value: "" }])}>
            <Plus className="size-4" aria-hidden />
            Add specification
          </Button>
        </div>
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <TextListSection title="Pros" field="pros" rows={pros} setRows={setPros} errors={errors} />
        <TextListSection title="Cons" field="cons" rows={cons} setRows={setCons} errors={errors} />
      </div>

      <Section title="Publishing" description="Publishing without a date publishes now. A future date schedules the product.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Status" htmlFor="status" error={errors.status}>
            <Select id="status" value={status} onChange={(e) => setStatus(e.target.value as PublishStatus)}>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </Select>
          </Field>
          <Field label="Publish date" htmlFor="published_at" error={errors.published_at} hint="Optional.">
            <TextInput id="published_at" type="datetime-local" value={publishedAt} onChange={(e) => setPublishedAt(e.target.value)} />
          </Field>
        </div>
      </Section>

      <Section title="Search engines" description="Optional. Defaults come from the name and short description.">
        <Field label="Meta title" htmlFor="meta_title" error={errors.meta_title}>
          <TextInput id="meta_title" value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} invalid={Boolean(errors.meta_title)} />
        </Field>
        <Field label="Meta description" htmlFor="meta_description" error={errors.meta_description} hint="Up to 320 characters.">
          <TextArea id="meta_description" value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} invalid={Boolean(errors.meta_description)} />
        </Field>
      </Section>

      <FormActions saving={saving} cancelHref="/admin/products" failure={failure} saved={saved} />
    </form>
  );
}

function TextListSection({
  title,
  field,
  rows,
  setRows,
  errors,
}: {
  title: string;
  field: "pros" | "cons";
  rows: TextRow[];
  setRows: (update: (rows: TextRow[]) => TextRow[]) => void;
  errors: Record<string, string>;
}) {
  return (
    <Section title={title} description="Up to 10 short points.">
      {errors[field] && <Notice>{errors[field]}</Notice>}
      {rows.map((row, index) => (
        <div key={row.key} className="flex items-end gap-3">
          <div className="flex-1">
            <Field label={`${title.slice(0, -1)} ${index + 1}`} htmlFor={`${field}-${row.key}`} error={errors[`${field}.${index}`]}>
              <TextInput
                id={`${field}-${row.key}`}
                value={row.text}
                onChange={(e) => setRows((all) => all.map((r) => (r.key === row.key ? { ...r, text: e.target.value } : r)))}
              />
            </Field>
          </div>
          <Button type="button" variant="secondary" aria-label={`Remove ${title.slice(0, -1).toLowerCase()} ${index + 1}`} onClick={() => setRows((all) => all.filter((r) => r.key !== row.key))}>
            <Trash2 className="size-4" aria-hidden />
          </Button>
        </div>
      ))}
      <div>
        <Button type="button" variant="secondary" disabled={rows.length >= 10} onClick={() => setRows((all) => [...all, { key: rowKey(), text: "" }])}>
          <Plus className="size-4" aria-hidden />
          Add {title.slice(0, -1).toLowerCase()}
        </Button>
      </div>
    </Section>
  );
}
