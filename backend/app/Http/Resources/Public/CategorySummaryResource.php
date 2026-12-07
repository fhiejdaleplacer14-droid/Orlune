<?php

namespace App\Http\Resources\Public;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** Minimal reference (name + slug) used inside other resources. Works for categories and brands. */
class CategorySummaryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return ['name' => $this->name, 'slug' => $this->slug];
    }
}
