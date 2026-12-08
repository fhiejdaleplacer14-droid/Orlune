export interface CloudinaryOptions {
  width: number;
  /** Crop to this aspect ratio, e.g. "4:5". Omit to keep the original shape. */
  aspect?: string;
  quality?: number;
}

const UPLOAD_SEGMENT = "/image/upload/";

/**
 * Adds Cloudinary delivery transforms to a stored media URL (brief §9):
 * the right width for the slot, modern formats (`f_auto`) and automatic quality.
 * URLs that are not Cloudinary uploads are returned unchanged.
 */
export function cloudinaryUrl(url: string, { width, aspect, quality }: CloudinaryOptions): string {
  if (!url.includes("res.cloudinary.com") || !url.includes(UPLOAD_SEGMENT)) return url;

  const transforms = [
    aspect ? `c_fill,g_auto,ar_${aspect}` : "c_limit",
    `w_${Math.round(width)}`,
    "f_auto",
    quality ? `q_${quality}` : "q_auto",
  ].join(",");

  return url.replace(UPLOAD_SEGMENT, `${UPLOAD_SEGMENT}${transforms}/`);
}
