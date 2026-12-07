<?php

namespace App\Http\Resources\Public;

use App\Models\Article;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Article */
class ArticleCardResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'title' => $this->title,
            'slug' => $this->slug,
            'excerpt' => $this->excerpt,
            'type' => $this->type->value,
            'cover' => MediaResource::make($this->whenLoaded('cover')),
            'reading_time_minutes' => $this->reading_time_minutes,
            'author' => $this->whenLoaded('author', fn () => ['name' => $this->author->name]),
            'category' => CategorySummaryResource::make($this->whenLoaded('category')),
            'published_at' => $this->published_at?->toIso8601String(),
        ];
    }
}
