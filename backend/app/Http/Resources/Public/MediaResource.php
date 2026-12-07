<?php

namespace App\Http\Resources\Public;

use App\Models\Media;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Media */
class MediaResource extends JsonResource
{
    /** Overridable alt text (e.g. per product image). */
    public ?string $altOverride = null;

    public function withAlt(?string $alt): static
    {
        $this->altOverride = $alt;

        return $this;
    }

    public function toArray(Request $request): array
    {
        return [
            // Public id lets the frontend build Cloudinary transformation URLs (thumbnails, responsive sizes).
            'public_id' => $this->cloudinary_public_id,
            'url' => $this->secure_url,
            'alt' => $this->altOverride ?? $this->alt_text ?? '',
            'width' => $this->width,
            'height' => $this->height,
        ];
    }
}
