import { adminApi } from "./client";
import type { Media, UploadSignature } from "./types";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export const ACCEPT_ATTRIBUTE = ACCEPTED_TYPES.join(",");

/**
 * Signed direct upload (brief §9): the file goes from the browser straight to Cloudinary,
 * then Laravel verifies the result with Cloudinary before adding it to the library.
 * The checks here only give faster feedback; the server enforces the real limits.
 */
export async function uploadImage(file: File, altText?: string): Promise<Media> {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    throw new Error("Choose a JPG, PNG, WebP or AVIF image.");
  }

  const { data: signature } = await adminApi.post<{ data: UploadSignature }>("/media/signature");
  if (file.size > signature.max_bytes) {
    throw new Error(`Images can be at most ${Math.round(signature.max_bytes / 1024 / 1024)} MB.`);
  }

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", signature.api_key);
  form.append("timestamp", String(signature.timestamp));
  form.append("folder", signature.folder);
  form.append("allowed_formats", signature.allowed_formats);
  form.append("signature", signature.signature);

  const upload = await fetch(signature.upload_url, { method: "POST", body: form });
  const uploaded = (await upload.json().catch(() => null)) as { public_id?: string; error?: { message: string } } | null;
  if (!upload.ok || !uploaded?.public_id) {
    throw new Error(uploaded?.error?.message ?? "Cloudinary rejected the upload.");
  }

  const { data } = await adminApi.post<{ data: Media }>("/media", { public_id: uploaded.public_id, alt_text: altText || null });
  return data;
}

/** Cloudinary delivery URL resized and auto-optimized (format and quality chosen per browser). */
export function thumbnailUrl(url: string, width: number, height: number): string {
  return url.replace("/image/upload/", `/image/upload/c_fill,w_${width},h_${height},f_auto,q_auto/`);
}
