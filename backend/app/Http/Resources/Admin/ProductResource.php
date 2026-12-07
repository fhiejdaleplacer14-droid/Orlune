<?php

namespace App\Http\Resources\Admin;

use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Product */
class ProductResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'category_id' => $this->category_id,
            'category' => $this->whenLoaded('category', fn () => ['id' => $this->category->id, 'name' => $this->category->name]),
            'brand_id' => $this->brand_id,
            'brand' => $this->whenLoaded('brand', fn () => $this->brand ? ['id' => $this->brand->id, 'name' => $this->brand->name] : null),
            'short_description' => $this->short_description,
            'description' => $this->description,
            'editorial_review' => $this->editorial_review,
            'specifications' => $this->specifications,
            'pros' => $this->pros,
            'cons' => $this->cons,
            'rating' => $this->rating,
            'meta_title' => $this->meta_title,
            'meta_description' => $this->meta_description,
            'status' => $this->status->value,
            'published_at' => $this->published_at,
            // Whether the public site shows it right now (published and not scheduled for later).
            'is_live' => $this->isPubliclyVisible(),
            'images' => $this->whenLoaded('images', fn () => $this->images->map(fn (ProductImage $image): array => [
                'media_id' => $image->media_id,
                'alt_text' => $image->alt_text,
                'display_order' => $image->display_order,
                'media' => MediaResource::make($image->media),
            ])),
            'affiliate_links_count' => $this->whenCounted('affiliateLinks'),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
