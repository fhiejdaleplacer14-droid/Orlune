"use client";

import { useState } from "react";
import { CloudinaryImage } from "@/components/ui/cloudinary-image";
import type { Media } from "@/types/public";

export function ProductGallery({ images, name }: { images: Media[]; name: string }) {
  const [selected, setSelected] = useState(0);
  const current = images[selected] ?? images[0];

  if (!current) {
    return <div className="aspect-[4/5] w-full rounded-md bg-beige" role="img" aria-label={`No photo of ${name} yet`} />;
  }

  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-beige">
        <CloudinaryImage media={current} aspect="4:5" sizes="(min-width: 1024px) 560px, 100vw" priority />
      </div>
      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2" aria-label="Product photos">
          {images.map((image, index) => (
            <li key={`${image.public_id}-${index}`}>
              <button
                type="button"
                onClick={() => setSelected(index)}
                aria-pressed={index === selected}
                aria-label={`Show photo ${index + 1} of ${images.length}`}
                className="relative block aspect-square w-full overflow-hidden rounded bg-beige opacity-70 ring-charcoal transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-olive aria-pressed:opacity-100 aria-pressed:ring-1"
              >
                <CloudinaryImage media={{ ...image, alt: "" }} aspect="1:1" sizes="110px" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
