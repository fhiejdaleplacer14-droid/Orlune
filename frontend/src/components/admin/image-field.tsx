"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ImagePlus, Library, Upload, X } from "lucide-react";
import { ApiError } from "@/lib/api/client";
import { errorMessage } from "@/lib/admin/client";
import { ACCEPT_ATTRIBUTE, thumbnailUrl, uploadImage } from "@/lib/admin/media";
import type { Media, Paginated } from "@/lib/admin/types";
import { useAdminQuery } from "@/lib/admin/use-admin-query";
import { Button, EmptyState, Loading, Notice, Pagination } from "./ui";

export function Thumbnail({ media, size = 96 }: { media: Media; size?: number }) {
  return (
    <Image
      unoptimized
      src={thumbnailUrl(media.url, size * 2, size * 2)}
      alt={media.alt_text ?? ""}
      width={size}
      height={size}
      className="rounded-md border border-line bg-beige object-cover"
      style={{ width: size, height: size }}
    />
  );
}

/** Upload a new image or reuse one from the library. Calls onSelect with the chosen media. */
export function ImageChooser({
  onSelect,
  label = "Add image",
  allowLibrary = true,
}: {
  onSelect: (media: Media) => void;
  label?: string;
  /** Off on the media library page itself, where browsing the library from the upload button makes no sense. */
  allowLibrary?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [browsing, setBrowsing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setUploading(true);
    setError(null);
    try {
      onSelect(await uploadImage(file));
    } catch (uploadError) {
      // ApiError messages are mapped for people; plain Errors come from the upload checks and are already readable.
      setError(!(uploadError instanceof ApiError) && uploadError instanceof Error ? uploadError.message : errorMessage(uploadError));
    } finally {
      setUploading(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <input
          ref={input}
          type="file"
          accept={ACCEPT_ATTRIBUTE}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(event) => event.target.files?.[0] && upload(event.target.files[0])}
        />
        <Button type="button" variant="secondary" busy={uploading} onClick={() => input.current?.click()}>
          {!uploading && <Upload className="size-4" aria-hidden />}
          {uploading ? "Uploading…" : label}
        </Button>
        {allowLibrary && (
          <Button type="button" variant="secondary" onClick={() => setBrowsing((open) => !open)}>
            <Library className="size-4" aria-hidden />
            {browsing ? "Close library" : "Choose from library"}
          </Button>
        )}
      </div>
      {error && <Notice>{error}</Notice>}
      {browsing && (
        <MediaPicker
          onPick={(media) => {
            onSelect(media);
            setBrowsing(false);
          }}
        />
      )}
    </div>
  );
}

function MediaPicker({ onPick }: { onPick: (media: Media) => void }) {
  const [page, setPage] = useState(1);
  const query = useAdminQuery<Paginated<Media>>(`/media?per_page=18&page=${page}`);

  if (query.status === "loading") return <Loading />;
  if (query.status === "error") return <Notice>{query.message}</Notice>;
  if (query.data.data.length === 0) return <EmptyState title="The library is empty">Upload an image first.</EmptyState>;

  return (
    <div className="rounded-lg border border-line bg-ivory p-4">
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {query.data.data.map((media) => (
          <li key={media.id}>
            <button
              type="button"
              onClick={() => onPick(media)}
              className="rounded-md focus-visible:outline-2 focus-visible:outline-olive"
              aria-label={`Use image ${media.alt_text || media.public_id}`}
            >
              <Thumbnail media={media} size={80} />
            </button>
          </li>
        ))}
      </ul>
      <Pagination page={page} lastPage={query.data.meta.last_page} total={query.data.meta.total} onChange={setPage} />
    </div>
  );
}

/** A single optional image (category image, brand or merchant logo). */
export function SingleImageField({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: Media | null;
  onChange: (media: Media | null) => void;
  error?: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium">{label}</span>
      {value ? (
        <div className="flex items-center gap-4">
          <Thumbnail media={value} />
          <Button type="button" variant="secondary" onClick={() => onChange(null)}>
            <X className="size-4" aria-hidden />
            Remove
          </Button>
        </div>
      ) : (
        <div className="flex items-center gap-3 text-sm text-muted">
          <ImagePlus className="size-4" aria-hidden />
          No image yet.
        </div>
      )}
      <ImageChooser onSelect={onChange} label={value ? "Replace image" : "Upload image"} />
      {error && <p className="text-xs text-red-800">{error}</p>}
    </div>
  );
}
