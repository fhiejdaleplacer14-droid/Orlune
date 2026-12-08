"use client";

import { useState, type FormEvent } from "react";
import { Pencil } from "lucide-react";
import { adminApi } from "@/lib/admin/client";
import type { Tag } from "@/lib/admin/types";
import { Cell, ResourceTable, useDelete, useSave } from "./resource";
import { Button, ConfirmButton, EmptyState, Notice, PageHeader, TextInput } from "./ui";

export function TagList() {
  const { notice, remove } = useDelete("/tags");
  const [version, setVersion] = useState(0);

  return (
    <>
      <PageHeader title="Tags" description="Tags group articles across categories, e.g. “linen” or “capsule wardrobe”. Tags are also created from the article form." />
      <NewTag onCreated={() => setVersion((v) => v + 1)} />
      {notice && (
        <div className="mb-4">
          <Notice>{notice}</Notice>
        </div>
      )}
      <ResourceTable<Tag>
        key={version}
        endpoint="/tags"
        searchPlaceholder="Search tags"
        head={["Name", "Articles", ""]}
        empty={<EmptyState title="No tags yet" />}
        row={(tag, reload) => <TagRow key={tag.id} tag={tag} reload={reload} onDelete={() => remove(tag.id, reload)} />}
      />
    </>
  );
}

function NewTag({ onCreated }: { onCreated: () => void }) {
  const { errors, failure, saving, save } = useSave();
  const [name, setName] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    const result = await save(() => adminApi.post<{ data: Tag }>("/tags", { name }));
    if (result) {
      setName("");
      onCreated();
    }
  }

  return (
    <form onSubmit={submit} noValidate className="mb-6 flex flex-wrap items-start gap-2">
      <div className="w-full max-w-xs">
        <label htmlFor="new-tag" className="sr-only">
          New tag name
        </label>
        <TextInput id="new-tag" placeholder="New tag name" value={name} onChange={(e) => setName(e.target.value)} invalid={Boolean(errors.name)} />
        {(errors.name || (failure && !errors.name)) && (
          <p id="new-tag-error" className="mt-1 text-xs text-red-800">
            {errors.name ?? failure}
          </p>
        )}
      </div>
      <Button type="submit" busy={saving}>
        Add tag
      </Button>
    </form>
  );
}

function TagRow({ tag, reload, onDelete }: { tag: Tag; reload: () => void; onDelete: () => Promise<void> }) {
  const { errors, failure, saving, save } = useSave();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(tag.name);
  const inputId = `tag-${tag.id}`;

  async function submit(event: FormEvent) {
    event.preventDefault();
    const result = await save(() => adminApi.put<{ data: Tag }>(`/tags/${tag.id}`, { name, slug: tag.slug }));
    if (result) {
      setEditing(false);
      reload();
    }
  }

  return (
    <tr>
      <Cell>
        {editing ? (
          <form onSubmit={submit} noValidate className="flex flex-wrap items-start gap-2">
            <div className="w-full max-w-xs">
              <label htmlFor={inputId} className="sr-only">
                Tag name
              </label>
              <TextInput
                id={inputId}
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                invalid={Boolean(errors.name)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    setName(tag.name);
                    setEditing(false);
                  }
                }}
              />
              {(errors.name || failure) && (
                <p id={`${inputId}-error`} className="mt-1 text-xs text-red-800">
                  {errors.name ?? failure}
                </p>
              )}
            </div>
            <Button type="submit" busy={saving}>
              Save
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setName(tag.name);
                setEditing(false);
              }}
            >
              Cancel
            </Button>
          </form>
        ) : (
          <div className="flex items-center gap-2">
            <span className="font-medium">{tag.name}</span>
            <button
              type="button"
              aria-label={`Rename ${tag.name}`}
              className="rounded p-1 text-muted hover:text-charcoal focus-visible:outline-2 focus-visible:outline-olive"
              onClick={() => setEditing(true)}
            >
              <Pencil className="size-3.5" aria-hidden />
            </button>
          </div>
        )}
      </Cell>
      <Cell>{tag.articles_count ?? 0}</Cell>
      <Cell className="text-right">
        <ConfirmButton label="Delete" confirmLabel="Delete tag" onConfirm={onDelete} />
      </Cell>
    </tr>
  );
}
