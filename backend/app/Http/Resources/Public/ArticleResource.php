<?php

namespace App\Http\Resources\Public;

use Illuminate\Http\Request;

class ArticleResource extends ArticleCardResource
{
    public function toArray(Request $request): array
    {
        return [
            ...parent::toArray($request),
            // Stored HTML. Sanitized on save by the editor pipeline (Phase 5).
            'content' => $this->content,
            'tags' => $this->whenLoaded('tags', fn () => CategorySummaryResource::collection($this->tags)),
            'products' => $this->whenLoaded('products', fn () => $this->products->map(fn ($product) => [
                ...ProductCardResource::make($product)->resolve($request),
                'note' => $product->pivot->note,
            ])),
            'has_affiliate_links' => $this->whenLoaded('products', fn () => $this->products->isNotEmpty()),
            'seo' => [
                'title' => $this->meta_title ?? $this->title,
                'description' => $this->meta_description ?? $this->excerpt,
            ],
        ];
    }
}
