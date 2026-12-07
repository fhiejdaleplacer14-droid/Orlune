<?php

namespace App\Http\Resources\Public;

use App\Models\Collection;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Collection */
class CollectionResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description,
            'cover' => MediaResource::make($this->whenLoaded('cover')),
            'products_count' => $this->whenCounted('products'),
            'products' => ProductCardResource::collection($this->whenLoaded('products')),
            'seo' => [
                'title' => $this->meta_title ?? $this->name,
                'description' => $this->meta_description ?? $this->description,
            ],
        ];
    }
}
