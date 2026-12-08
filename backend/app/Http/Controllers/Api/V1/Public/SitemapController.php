<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Collection;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;

/**
 * Every public page's slug and last-change time, for the site's sitemap.xml. Uses the same
 * visibility rules as the list endpoints, so nothing unpublished can leak.
 */
class SitemapController extends Controller
{
    public function __invoke(): JsonResponse
    {
        return response()->json(['data' => [
            'products' => $this->entries(Product::published()),
            'articles' => $this->entries(Article::published()),
            'collections' => $this->entries(Collection::published()),
            'categories' => $this->entries(Category::active()),
            'brands' => $this->entries(Brand::query()->whereHas('products', fn (Builder $query) => $query->published())),
        ]]);
    }

    /** @return list<array{slug: string, updated_at: string|null}> */
    private function entries(Builder $query): array
    {
        return $query
            ->orderBy('slug')
            ->get(['slug', 'updated_at'])
            ->map(fn ($model) => ['slug' => $model->slug, 'updated_at' => $model->updated_at?->toIso8601String()])
            ->all();
    }
}
