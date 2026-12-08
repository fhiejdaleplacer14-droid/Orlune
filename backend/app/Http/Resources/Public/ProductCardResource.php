<?php

namespace App\Http\Resources\Public;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** Compact product for grids and lists. @mixin \App\Models\Product */
class ProductCardResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $image = $this->relationLoaded('images') ? $this->images->first() : null;

        return [
            'name' => $this->name,
            'slug' => $this->slug,
            'short_description' => $this->short_description,
            'rating' => $this->rating,
            'category' => CategorySummaryResource::make($this->whenLoaded('category')),
            'brand' => CategorySummaryResource::make($this->whenLoaded('brand')),
            'image' => $image?->media ? MediaResource::make($image->media)->withAlt($image->alt_text) : null,
            'published_at' => $this->published_at?->toIso8601String(),
            // The main store link, so a card can show its own buy button (null when there is none).
            'offer' => $this->whenLoaded('usableAffiliateLinks', fn () => ($link = $this->usableAffiliateLinks->first()) ? [
                'id' => $link->id,
                'merchant' => $link->affiliateProgram->merchant->name,
                'url' => $link->destination_url,
            ] : null),
        ];
    }
}
