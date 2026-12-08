"use client";

import Image, { type ImageLoaderProps } from "next/image";
import { cloudinaryUrl } from "@/lib/cloudinary";
import type { Media } from "@/types/public";

interface Props {
  media: Media;
  /** The `sizes` attribute: how wide the image is shown at each breakpoint. */
  sizes: string;
  /** Crop to this aspect ratio, e.g. "4:5". The box must then have the same ratio. */
  aspect?: string;
  priority?: boolean;
  className?: string;
}

/**
 * Responsive image served straight from Cloudinary at the width the browser needs.
 * Fills its (relatively positioned) parent.
 */
export function CloudinaryImage({ media, sizes, aspect, priority = false, className = "" }: Props) {
  const loader = ({ src, width, quality }: ImageLoaderProps) => cloudinaryUrl(src, { width, aspect, quality });

  return (
    <Image
      src={media.url}
      alt={media.alt}
      fill
      sizes={sizes}
      loader={loader}
      priority={priority}
      className={`object-cover ${className}`}
    />
  );
}
