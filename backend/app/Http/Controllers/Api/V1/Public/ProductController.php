<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\Public\ProductIndexRequest;
use App\Http\Resources\Public\ArticleCardResource;
use App\Http\Resources\Public\ProductCardResource;
use App\Http\Resources\Public\ProductResource;
use App\Models\Article;
use App\Models\Product;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProductController extends Controller
{
    public function index(ProductIndexRequest $request): AnonymousResourceCollection
    {
        $filters = $request->validated();

        $query = Product::query()
            ->published()
            ->with(Product::CARD_RELATIONS)
            ->inCategory($filters['category'] ?? null)
            ->ofBrand($filters['brand'] ?? null)
            ->search($filters['q'] ?? null);

        // A search query is ranked by relevance unless a sort is explicitly requested.
        match ($filters['sort'] ?? (isset($filters['q']) ? 'relevance' : 'newest')) {
            'popular' => $query->popular(),
            'newest' => $query->latest('published_at'),
            'relevance' => null,
        };

        return ProductCardResource::collection(
            $query->paginate($filters['per_page'] ?? 24)->withQueryString()
        );
    }

    public function show(string $slug): ProductResource
    {
        $product = Product::query()
            ->published()
            ->where('slug', $slug)
            ->with([
                ...Product::CARD_RELATIONS,
                'affiliateLinks' => fn ($q) => $q->usable()->with('affiliateProgram.merchant'),
            ])
            ->firstOrFail();

        return ProductResource::make($product)->additional(['related' => [
            'products' => ProductCardResource::collection(
                Product::published()
                    ->where('category_id', $product->category_id)
                    ->whereKeyNot($product->id)
                    ->with(Product::CARD_RELATIONS)
                    ->latest('published_at')
                    ->limit(4)
                    ->get()
            ),
            'articles' => ArticleCardResource::collection(
                $product->articles()->published()->with(Article::CARD_RELATIONS)
                    ->latest('published_at')->limit(3)->get()
            ),
        ]]);
    }
}
