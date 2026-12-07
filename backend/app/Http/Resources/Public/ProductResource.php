<?php

namespace App\Http\Resources\Public;

use App\Models\AffiliateLink;
use Illuminate\Http\Request;

/** Full product page. Affiliate destination URLs are NOT included: the click endpoint (Phase 5) returns them. */
class ProductResource extends ProductCardResource
{
    public function toArray(Request $request): array
    {
        return [
            ...parent::toArray($request),
            'description' => $this->description,
            'editorial_review' => $this->editorial_review,
            'specifications' => $this->specifications ?? [],
            'pros' => $this->pros ?? [],
            'cons' => $this->cons ?? [],
            'images' => $this->whenLoaded('images', fn () => $this->images
                ->filter(fn ($img) => $img->media)
                ->map(fn ($img) => MediaResource::make($img->media)->withAlt($img->alt_text))
                ->values()),
            'offers' => $this->whenLoaded('affiliateLinks', fn () => $this->affiliateLinks
                ->sortByDesc('is_primary')
                ->map(fn (AffiliateLink $link) => [
                    'id' => $link->id,
                    'merchant' => $link->affiliateProgram->merchant->name,
                    'is_primary' => $link->is_primary,
                    'disclosure' => $link->affiliateProgram->disclosure_text,
                ])->values()),
            'seo' => [
                'title' => $this->meta_title ?? $this->name,
                'description' => $this->meta_description ?? $this->short_description,
            ],
        ];
    }
}
