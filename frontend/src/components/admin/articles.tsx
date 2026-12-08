"use client";

import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, Plus, X } from "lucide-react";
import { adminApi } from "@/lib/admin/client";
import type { Article, ArticleStatus, ArticleType, Category, Media, Paginated, PickedProduct, Tag } from "@/lib/admin/types";
import { useAdminQuery } from "@/lib/admin/use-admin-query";
import { ARTICLE_TYPE_LABELS } from "@/lib/format";
import { Thumbnail, SingleImageField } from "./image-field";
import { ProductPicker } from "./product-picker";
import { Cell, FormActions, LoadRecord, ResourceTable, nullable, toLocalInput, useDelete, useSave } from "./resource";
import { RichTextEditor } from "./rich-text-editor";
import { Badge, Button, ConfirmButton, EmptyState, Field, LinkButton, Notice, PageHeader, Section, Select, TextArea, TextInput } from "./ui";

const ARTICLE_TYPES = Object.keys(ARTICLE_TYPE_LABELS) as ArticleType[];

const statusFilters: { value: "" | ArticleStatus; label: string }[] = [
  { value: "", label: "All" },
  { value: "draft", label: "Drafts" },
  { value: "scheduled", label: "Scheduled" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
];

/** "live" once visible on the site; otherwise the stored status. */
function publicState(article: Pick<Article, "status" | "is_live">): string {
  return article.status === "published" && article.is_live ? "live" : article.status;
}

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

export function ArticleList() {
  const [status, setStatus] = useState<"" | ArticleStatus>("");
  const [type, setType] = useState<"" | ArticleType>("");
  const { notice, remove } = useDelete("/articles");
  const filters = `${status ? `&status=${status}` : ""}${type ? `&type=${type}` : ""}`;

  return (
    <>
      <PageHeader
        title="Articles"
        description="Reviews, buying guides and stories. Articles that sent clicks can be archived, not deleted."
        actions={
          <LinkButton href="/admin/articles/new">
            <Plus className="size-4" aria-hidden />
            New article
          </LinkButton>
        }
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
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
        <div className="w-48">
          <Select aria-label="Filter by type" value={type} onChange={(event) => setType(event.target.value as "" | ArticleType)}>
            <option value="">All types</option>
            {ARTICLE_TYPES.map((value) => (
              <option key={value} value={value}>
                {ARTICLE_TYPE_LABELS[value]}
              </option>
            ))}
          </Select>
        </div>
      </div>
      {notice && (
        <div className="mb-4">
          <Notice>{notice}</Notice>
        </div>
      )}
      <ResourceTable<Article>
        endpoint="/articles"
        filters={filters}
        searchPlaceholder="Search articles by title"
        head={["", "Title", "Category", "Status", "Clicks", "Updated", ""]}
        empty={
          <EmptyState title="No articles here yet">
            <Link href="/admin/articles/new" className="underline underline-offset-2">
              Write the first one
            </Link>
          </EmptyState>
        }
        row={(article, reload) => (
          <tr key={article.id}>
            <Cell className="w-16">{article.cover && <Thumbnail media={article.cover} size={40} />}</Cell>
            <Cell>
              <Link href={`/admin/articles/${article.id}`} className="font-medium hover:text-olive">
                {article.title}
              </Link>
              <p className="text-xs text-muted">
                {ARTICLE_TYPE_LABELS[article.type]}
                {article.author && ` · ${article.author.name}`}
              </p>
            </Cell>
            <Cell>{article.category?.name ?? <span className="text-muted">None</span>}</Cell>
            <Cell>
              <Badge value={publicState(article)} />
            </Cell>
            <Cell>{(article.clicks_count ?? 0).toLocaleString()}</Cell>
            <Cell className="whitespace-nowrap text-muted">{dateFormat.format(new Date(article.updated_at))}</Cell>
            <Cell className="text-right">
              <ConfirmButton label="Delete" confirmLabel="Delete article" onConfirm={() => remove(article.id, reload)} />
            </Cell>
          </tr>
        )}
      />
    </>
  );
}

export function EditArticle({ id }: { id: string }) {
  return <LoadRecord<Article> path={`/articles/${id}`}>{(article) => <ArticleForm article={article} />}</LoadRecord>;
}

export function ArticleForm({ article }: { article?: Article }) {
  const router = useRouter();
  const categories = useAdminQuery<Paginated<Category>>("/categories?per_page=100");
  const { errors, failure, saving, save } = useSave();
  const [saved, setSaved] = useState<Article | null>(null);
  const current = saved ?? article;

  const [title, setTitle] = useState(article?.title ?? "");
  const [slug, setSlug] = useState(article?.slug ?? "");
  const [type, setType] = useState<ArticleType>(article?.type ?? "review");
  const [categoryId, setCategoryId] = useState(article?.category_id ? String(article.category_id) : "");
  const [excerpt, setExcerpt] = useState(article?.excerpt ?? "");
  const [content, setContent] = useState(article?.content ?? "");
  const [cover, setCover] = useState<Media | null>(article?.cover ?? null);
  const [tags, setTags] = useState<string[]>((article?.tags ?? []).map((tag) => tag.name));
  const [products, setProducts] = useState<PickedProduct[]>(article?.products ?? []);
  const [status, setStatus] = useState<ArticleStatus>(article?.status ?? "draft");
  const [publishedAt, setPublishedAt] = useState(toLocalInput(article?.published_at ?? null));
  const [metaTitle, setMetaTitle] = useState(article?.meta_title ?? "");
  const [metaDescription, setMetaDescription] = useState(article?.meta_description ?? "");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaved(null);
    const payload = {
      title,
      slug: nullable(slug),
      type,
      category_id: categoryId ? Number(categoryId) : null,
      excerpt,
      content,
      cover_media_id: cover?.id ?? null,
      tags,
      products: products.map((product) => ({ product_id: product.id, note: nullable(product.note ?? "") })),
      status,
      published_at: publishedAt ? new Date(publishedAt).toISOString() : null,
      meta_title: nullable(metaTitle),
      meta_description: nullable(metaDescription),
    };

    const result = await save(() =>
      article
        ? adminApi.put<{ data: Article }>(`/articles/${article.id}`, payload)
        : adminApi.post<{ data: Article }>("/articles", payload),
    );
    if (!result) return;

    if (article) {
      // The server may turn "published + future date" into "scheduled" and fill in the date.
      setSaved(result.data);
      setStatus(result.data.status);
      setPublishedAt(toLocalInput(result.data.published_at));
    } else {
      router.push(`/admin/articles/${result.data.id}`);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <PageHeader
        title={article ? article.title : "New article"}
        description={current ? `Last saved ${new Date(current.updated_at).toLocaleString()}` : "Saved as a draft until you publish it."}
        actions={
          current && (
            <>
              <Badge value={publicState(current)} />
              <LinkButton href={`/admin/preview/articles/${current.id}`} target="_blank" variant="secondary">
                <Eye className="size-4" aria-hidden />
                Preview
                <span className="sr-only">(opens in a new tab)</span>
              </LinkButton>
            </>
          )
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <Section title="Writing">
            <Field label="Title" htmlFor="title" error={errors.title}>
              <TextInput id="title" value={title} onChange={(e) => setTitle(e.target.value)} invalid={Boolean(errors.title)} />
            </Field>
            <Field label="Excerpt" htmlFor="excerpt" error={errors.excerpt} hint={`${excerpt.length}/500 characters. Shown under the title and on article cards.`}>
              <TextArea id="excerpt" maxLength={500} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} invalid={Boolean(errors.excerpt)} />
            </Field>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="content" className="text-sm font-medium">
                Article
              </label>
              <RichTextEditor
                id="content"
                label="Article"
                value={content}
                onChange={setContent}
                invalid={Boolean(errors.content)}
                describedBy={errors.content ? "content-error" : "content-hint"}
              />
              {errors.content ? (
                <p id="content-error" className="text-xs text-red-800">
                  {errors.content}
                </p>
              ) : (
                <p id="content-hint" className="text-xs text-muted">
                  Use headings to split the article; they become the table of contents. Select text to add a link.
                </p>
              )}
            </div>
          </Section>

          <Section
            title="Recommended products"
            description="Shown as the top picks box and the comparison table. Give your favourites a badge, like “Best overall” or “Best budget”."
          >
            <ProductPicker value={products} onChange={setProducts} max={30} withNotes errors={errors} />
          </Section>

          <Section title="Search engines" description="Optional. Defaults come from the title and excerpt.">
            <Field label="Meta title" htmlFor="meta_title" error={errors.meta_title} hint={`${metaTitle.length} characters; about 60 show in Google.`}>
              <TextInput id="meta_title" value={metaTitle} onChange={(e) => setMetaTitle(e.target.value)} invalid={Boolean(errors.meta_title)} />
            </Field>
            <Field label="Meta description" htmlFor="meta_description" error={errors.meta_description} hint={`${metaDescription.length}/320 characters; about 155 show in Google.`}>
              <TextArea id="meta_description" value={metaDescription} onChange={(e) => setMetaDescription(e.target.value)} invalid={Boolean(errors.meta_description)} />
            </Field>
          </Section>
        </div>

        <div className="flex flex-col gap-6">
          <Section title="Publishing">
            <Field label="Status" htmlFor="status" error={errors.status}>
              <Select id="status" value={status} onChange={(e) => setStatus(e.target.value as ArticleStatus)}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="scheduled">Scheduled</option>
                <option value="archived">Archived</option>
              </Select>
            </Field>
            <Field
              label="Publish date"
              htmlFor="published_at"
              error={errors.published_at}
              hint={status === "scheduled" ? "Required: the article goes live at this time." : "Optional. Empty means now when published."}
            >
              <TextInput
                id="published_at"
                type="datetime-local"
                value={publishedAt}
                onChange={(e) => setPublishedAt(e.target.value)}
                invalid={Boolean(errors.published_at)}
              />
            </Field>
          </Section>

          <Section title="Details">
            <Field label="Type" htmlFor="type" error={errors.type}>
              <Select id="type" value={type} onChange={(e) => setType(e.target.value as ArticleType)}>
                {ARTICLE_TYPES.map((value) => (
                  <option key={value} value={value}>
                    {ARTICLE_TYPE_LABELS[value]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Category" htmlFor="category_id" error={errors.category_id}>
              <Select id="category_id" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} invalid={Boolean(errors.category_id)}>
                <option value="">No category</option>
                {categories.status === "success" &&
                  categories.data.data.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
              </Select>
            </Field>
            <TagField value={tags} onChange={setTags} errors={errors} />
            <Field label="Slug" htmlFor="slug" error={errors.slug} hint="Used in the URL. Empty: made from the title.">
              <TextInput id="slug" value={slug} onChange={(e) => setSlug(e.target.value)} invalid={Boolean(errors.slug)} />
            </Field>
          </Section>

          <Section title="Cover image" description="Shown at the top of the article and on cards.">
            <SingleImageField label="Cover" value={cover} onChange={setCover} error={errors.cover_media_id} />
          </Section>
        </div>
      </div>

      <FormActions saving={saving} cancelHref="/admin/articles" failure={failure} saved={Boolean(saved)} />
    </form>
  );
}

/** Free-text tags: Enter or comma adds one, existing tags are suggested. New names create tags on save. */
function TagField({ value, onChange, errors }: { value: string[]; onChange: (tags: string[]) => void; errors: Record<string, string> }) {
  const listId = useId();
  const [draft, setDraft] = useState("");
  const existing = useAdminQuery<Paginated<Tag>>("/tags?per_page=100");
  const error = errors.tags ?? Object.entries(errors).find(([key]) => key.startsWith("tags."))?.[1];

  function add(text: string = draft) {
    const name = text.replace(/,/g, " ").trim();
    setDraft("");
    if (!name || value.some((tag) => tag.toLowerCase() === name.toLowerCase())) return;
    onChange([...value, name]);
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="tag-input" className="text-sm font-medium">
        Tags
      </label>
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="Chosen tags">
          {value.map((tag) => (
            <li key={tag} className="inline-flex items-center gap-1 rounded-full bg-beige py-0.5 pr-1 pl-3 text-xs">
              {tag}
              <button
                type="button"
                aria-label={`Remove tag ${tag}`}
                className="rounded-full p-1 hover:bg-line focus-visible:outline-2 focus-visible:outline-olive"
                onClick={() => onChange(value.filter((item) => item !== tag))}
              >
                <X className="size-3" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      <TextInput
        id="tag-input"
        list={listId}
        value={draft}
        placeholder="Type a tag and press Enter"
        disabled={value.length >= 20}
        invalid={Boolean(error)}
        aria-describedby={error ? "tag-input-error" : undefined}
        onChange={(event) => (event.target.value.endsWith(",") ? add(event.target.value) : setDraft(event.target.value))}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            add();
          }
          if (event.key === "Backspace" && draft === "" && value.length > 0) {
            onChange(value.slice(0, -1));
          }
        }}
        onBlur={() => add()}
      />
      <datalist id={listId}>
        {existing.status === "success" && existing.data.data.map((tag) => <option key={tag.id} value={tag.name} />)}
      </datalist>
      {error ? (
        <p id="tag-input-error" className="text-xs text-red-800">
          {error}
        </p>
      ) : (
        <p className="text-xs text-muted">Up to 20. Readers can browse the journal by tag.</p>
      )}
    </div>
  );
}
