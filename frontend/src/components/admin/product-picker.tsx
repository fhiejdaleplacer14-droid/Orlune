"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import type { Paginated, PickedProduct, Product } from "@/lib/admin/types";
import { useAdminQuery } from "@/lib/admin/use-admin-query";
import { Thumbnail } from "./image-field";
import { Badge, Button, Loading, Notice, SearchBox, TextInput } from "./ui";

function toPicked(product: Product): PickedProduct {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    rating: product.rating,
    is_live: product.is_live,
    image: product.images?.[0]?.media ?? null,
    note: null,
  };
}

/**
 * Choose products for an article or collection: search, add, reorder and (for articles)
 * give each a short note such as "Best overall". Order here is the order on the site.
 */
export function ProductPicker({
  value,
  onChange,
  max,
  withNotes = false,
  errors,
  field = "products",
}: {
  value: PickedProduct[];
  onChange: (products: PickedProduct[]) => void;
  max: number;
  withNotes?: boolean;
  errors: Record<string, string>;
  /** Request field name, to find "products.2.note"-style validation errors. */
  field?: string;
}) {
  const [search, setSearch] = useState("");
  const term = search.trim();
  const results = useAdminQuery<Paginated<Product>>(term ? `/products?per_page=8&q=${encodeURIComponent(term)}` : null);
  const chosen = new Set(value.map((product) => product.id));
  const full = value.length >= max;

  function move(index: number, offset: -1 | 1) {
    const next = [...value];
    [next[index], next[index + offset]] = [next[index + offset], next[index]];
    onChange(next);
  }

  return (
    <div className="flex flex-col gap-4">
      {errors[field] && <Notice>{errors[field]}</Notice>}

      {value.length === 0 ? (
        <p className="text-sm text-muted">No products yet. Search below to add some.</p>
      ) : (
        <ol className="flex flex-col gap-2">
          {value.map((product, index) => {
            const error = errors[`${field}.${index}.product_id`] ?? errors[`${field}.${index}`] ?? errors[`${field}.${index}.note`];
            return (
              <li key={product.id} className="flex flex-col gap-3 rounded-md border border-line p-3">
                <div className="flex items-center gap-3">
                  <span className="w-5 shrink-0 text-right text-sm text-muted tabular-nums">{index + 1}</span>
                  {product.image ? <Thumbnail media={product.image} size={48} /> : <span className="size-12 shrink-0 rounded-md bg-beige" aria-hidden />}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{product.name}</p>
                    <p className="flex items-center gap-2 text-xs text-muted">
                      {product.rating ? <span>Rated {product.rating}/10</span> : <span>No rating</span>}
                      {!product.is_live && <Badge value="draft" />}
                    </p>
                    {error && <p className="mt-1 text-xs text-red-800">{error}</p>}
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button type="button" variant="secondary" aria-label={`Move ${product.name} up`} disabled={index === 0} onClick={() => move(index, -1)}>
                      <ArrowUp className="size-4" aria-hidden />
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      aria-label={`Move ${product.name} down`}
                      disabled={index === value.length - 1}
                      onClick={() => move(index, 1)}
                    >
                      <ArrowDown className="size-4" aria-hidden />
                    </Button>
                    <Button type="button" variant="secondary" aria-label={`Remove ${product.name}`} onClick={() => onChange(value.filter((item) => item.id !== product.id))}>
                      <X className="size-4" aria-hidden />
                    </Button>
                  </div>
                </div>
                {withNotes && (
                  <div className="flex items-center gap-3 pl-8">
                    <label htmlFor={`note-${product.id}`} className="shrink-0 text-xs text-muted">
                      Badge
                    </label>
                    <TextInput
                      id={`note-${product.id}`}
                      placeholder="Optional, e.g. Best overall"
                      maxLength={100}
                      aria-description={`Shown on ${product.name} in the article`}
                      value={product.note ?? ""}
                      onChange={(event) =>
                        onChange(value.map((item) => (item.id === product.id ? { ...item, note: event.target.value } : item)))
                      }
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}

      {value.some((product) => !product.is_live) && (
        <p className="text-xs text-muted">Products marked draft are hidden on the site until they are published.</p>
      )}

      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium" aria-hidden>
          Add a product
        </span>
        <SearchBox value={search} onChange={setSearch} placeholder="Search products to add" />
        <p className="text-xs text-muted">{full ? `The limit is ${max} products.` : `Up to ${max} products.`}</p>
      </div>
      {term && results.status === "loading" && <Loading />}
      {term && results.status === "error" && <Notice>{results.message}</Notice>}
      {term && results.status === "success" && (
        <ul className="flex flex-col divide-y divide-line rounded-md border border-line" aria-label="Search results">
          {results.data.data.length === 0 && <li className="px-4 py-3 text-sm text-muted">No products match “{term}”.</li>}
          {results.data.data.map((product) => (
            <li key={product.id} className="flex items-center gap-3 px-3 py-2">
              {product.images?.[0] ? <Thumbnail media={product.images[0].media} size={40} /> : <span className="size-10 rounded-md bg-beige" aria-hidden />}
              <span className="flex-1 text-sm">{product.name}</span>
              <Button
                type="button"
                variant="secondary"
                disabled={full || chosen.has(product.id)}
                aria-label={chosen.has(product.id) ? `${product.name} already added` : `Add ${product.name}`}
                onClick={() => onChange([...value, toPicked(product)])}
              >
                <Plus className="size-4" aria-hidden />
                {chosen.has(product.id) ? "Added" : "Add"}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
