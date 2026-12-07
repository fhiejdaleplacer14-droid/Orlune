"use client";

import { useState } from "react";
import { adminApi } from "@/lib/admin/client";
import type { Media, Paginated } from "@/lib/admin/types";
import { useAdminQuery } from "@/lib/admin/use-admin-query";
import { ImageChooser, Thumbnail } from "./image-field";
import { useDelete, useSave } from "./resource";
import { Button, ConfirmButton, EmptyState, Loading, Notice, PageHeader, Pagination, SearchBox, TextInput } from "./ui";

export function MediaLibrary() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ page: String(page), per_page: "24" });
  if (search.trim()) params.set("q", search.trim());
  const query = useAdminQuery<Paginated<Media>>(`/media?${params}`);
  const { notice, remove } = useDelete("/media");

  return (
    <>
      <PageHeader
        title="Media library"
        description="Images are stored on Cloudinary. An image in use can't be deleted until it's removed everywhere."
      />
      <div className="mb-6 flex flex-col gap-4">
        <ImageChooser label="Upload image" allowLibrary={false} onSelect={() => query.reload()} />
        <SearchBox
          value={search}
          placeholder="Search by alt text"
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
        />
      </div>
      {notice && (
        <div className="mb-4">
          <Notice>{notice}</Notice>
        </div>
      )}
      {query.status === "loading" && <Loading />}
      {query.status === "error" && <Notice>{query.message}</Notice>}
      {query.status === "success" &&
        (query.data.data.length === 0 ? (
          <EmptyState title={search ? `Nothing matches “${search}”.` : "No images yet"} />
        ) : (
          <>
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {query.data.data.map((media) => (
                <MediaCard key={media.id} media={media} onDelete={() => remove(media.id, query.reload)} />
              ))}
            </ul>
            <Pagination page={page} lastPage={query.data.meta.last_page} total={query.data.meta.total} onChange={setPage} />
          </>
        ))}
    </>
  );
}

function MediaCard({ media, onDelete }: { media: Media; onDelete: () => Promise<void> }) {
  const [altText, setAltText] = useState(media.alt_text ?? "");
  const { failure, saving, save } = useSave();
  const [saved, setSaved] = useState(false);

  async function saveAlt() {
    setSaved(false);
    const result = await save(() => adminApi.put(`/media/${media.id}`, { alt_text: altText.trim() || null }));
    if (result) setSaved(true);
  }

  return (
    <li className="flex gap-4 rounded-lg border border-line bg-white p-4">
      <Thumbnail media={media} size={96} />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <label htmlFor={`alt-${media.id}`} className="text-xs font-medium">
          Alt text
        </label>
        <TextInput
          id={`alt-${media.id}`}
          value={altText}
          onChange={(e) => {
            setAltText(e.target.value);
            setSaved(false);
          }}
        />
        <p className="text-xs text-muted">
          {media.width}×{media.height} · {media.format.toUpperCase()} · {Math.round(media.bytes / 1024)} KB
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="secondary" busy={saving} onClick={saveAlt}>
            Save
          </Button>
          <ConfirmButton label="Delete" confirmLabel="Delete image" onConfirm={onDelete} />
          {saved && <span className="text-xs text-olive">Saved</span>}
          {failure && <span className="text-xs text-red-800">{failure}</span>}
        </div>
      </div>
    </li>
  );
}
