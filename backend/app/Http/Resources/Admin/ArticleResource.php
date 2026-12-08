<?php

namespace App\Http\Resources\Admin;

use App\Models\Article;
use App\Models\Product;
use App\Models\Tag;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Article */
class ArticleResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'type' => $this->type->value,
            'category_id' => $this->category_id,
            'category' => $this->whenLoaded('category', fn () => $this->category ? ['id' => $this->category->id, 'name' => $this->category->name] : null),
            'excerpt' => $this->excerpt,
            'content' => $this->whenHas('content'),
            'cover_media_id' => $this->cover_media_id,
            'cover' => $this->whenLoaded('cover', fn () => $this->cover ? MediaResource::make($this->cover) : null),
            'meta_title' => $this->meta_title,
            'meta_description' => $this->meta_description,
            'reading_time_minutes' => $this->reading_time_minutes,
            'status' => $this->status->value,
            'published_at' => $this->published_at,
            // Whether the public site shows it right now (scheduled articles go live on their date).
            'is_live' => $this->isPubliclyVisible(),
            'author' => $this->whenLoaded('author', fn () => ['id' => $this->author->id, 'name' => $this->author->name]),
            'tags' => $this->whenLoaded('tags', fn () => $this->tags->map(fn (Tag $tag): array => ['id' => $tag->id, 'name' => $tag->name])),
            'products' => $this->whenLoaded('products', fn () => $this->products->map(fn (Product $product): array => [
                'id' => $product->id,
                'name' => $product->name,
                'slug' => $product->slug,
                'rating' => $product->rating,
                'is_live' => $product->isPubliclyVisible(),
                'image' => $product->relationLoaded('images') && $product->images->isNotEmpty()
                    ? MediaResource::make($product->images->first()->media)
                    : null,
                'note' => $product->pivot->note,
            ])),
            'clicks_count' => $this->whenCounted('affiliateClicks'),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
