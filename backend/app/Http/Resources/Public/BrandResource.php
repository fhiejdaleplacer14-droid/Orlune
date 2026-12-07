<?php

namespace App\Http\Resources\Public;

use App\Models\Brand;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Brand */
class BrandResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description,
            'logo' => MediaResource::make($this->whenLoaded('logo')),
            'products_count' => $this->whenCounted('products'),
        ];
    }
}
