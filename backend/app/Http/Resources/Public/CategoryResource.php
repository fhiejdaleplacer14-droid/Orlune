<?php

namespace App\Http\Resources\Public;

use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Category */
class CategoryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description,
            'image' => MediaResource::make($this->whenLoaded('image')),
            'products_count' => $this->whenCounted('products'),
            'seo' => [
                'title' => $this->meta_title ?? $this->name,
                'description' => $this->meta_description ?? $this->description,
            ],
        ];
    }
}
