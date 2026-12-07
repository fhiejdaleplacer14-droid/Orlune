<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Resources\Public\ArticleCardResource;
use App\Http\Resources\Public\CollectionResource;
use App\Http\Resources\Public\ProductCardResource;
use App\Models\Article;
use App\Models\Collection;
use App\Models\Product;
use Illuminate\Http\JsonResponse;

/** Homepage sections in one request. Curated "featured" picks from site settings arrive in Phase 5. */
class HomeController extends Controller
{
    public function __invoke(): JsonResponse
    {
        return response()->json(['data' => [
            'latest_articles' => ArticleCardResource::collection(
                Article::published()->with(Article::CARD_RELATIONS)->latest('published_at')->limit(4)->get()
            ),
            'collections' => CollectionResource::collection(
                Collection::published()->with('cover')->withCount(['products' => fn ($q) => $q->published()])
                    ->latest('published_at')->limit(4)->get()
            ),
            'trending_products' => ProductCardResource::collection(
                Product::published()->with(Product::CARD_RELATIONS)->popular()->limit(8)->get()
            ),
            'latest_products' => ProductCardResource::collection(
                Product::published()->with(Product::CARD_RELATIONS)->latest('published_at')->limit(8)->get()
            ),
        ]]);
    }
}
