<?php

namespace App\Http\Resources\Admin;

use App\Models\Collection;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Collection */
class CollectionResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description,
            'cover_media_id' => $this->cover_media_id,
            'cover' => $this->whenLoaded('cover', fn () => $this->cover ? MediaResource::make($this->cover) : null),
            'meta_title' => $this->meta_title,
            'meta_description' => $this->meta_description,
            'status' => $this->status->value,
            'published_at' => $this->published_at,
            'is_live' => $this->isPubliclyVisible(),
            'products' => $this->whenLoaded('products', fn () => $this->products->map(fn (Product $product): array => [
                'id' => $product->id,
                'name' => $product->name,
                'slug' => $product->slug,
                'rating' => $product->rating,
                'is_live' => $product->isPubliclyVisible(),
                'image' => $product->relationLoaded('images') && $product->images->isNotEmpty()
                    ? MediaResource::make($product->images->first()->media)
                    : null,
            ])),
            'products_count' => $this->whenCounted('products'),
            'updated_at' => $this->updated_at,
        ];
    }
}
