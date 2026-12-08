<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Resources\Public\ArticleCardResource;
use App\Http\Resources\Public\CollectionResource;
use App\Http\Resources\Public\ProductCardResource;
use App\Models\Article;
use App\Models\Collection;
use App\Models\Product;
use App\Models\SiteSetting;
use Illuminate\Database\Eloquent\Collection as EloquentCollection;
use Illuminate\Http\JsonResponse;

/**
 * Homepage sections in one request. The owner's picks from website settings come first
 * (`home_featured_article_id`, `home_featured_collection_ids`); anything unset or no longer
 * published falls back to the newest content.
 */
class HomeController extends Controller
{
    private const SECTION_SIZE = 4;

    public function __invoke(): JsonResponse
    {
        return response()->json(['data' => [
            'latest_articles' => ArticleCardResource::collection($this->articles()),
            'collections' => CollectionResource::collection($this->collections()),
            'top_rated_products' => ProductCardResource::collection(
                Product::published()->with(Product::CARD_RELATIONS)->whereNotNull('rating')
                    ->orderByDesc('rating')->latest('published_at')->limit(8)->get()
            ),
            'trending_products' => ProductCardResource::collection(
                Product::published()->with(Product::CARD_RELATIONS)->popular()->limit(8)->get()
            ),
            'latest_products' => ProductCardResource::collection(
                Product::published()->with(Product::CARD_RELATIONS)->latest('published_at')->limit(8)->get()
            ),
        ]]);
    }

    /** @return EloquentCollection<int, Article> The featured article first (the homepage hero), then the newest. */
    private function articles(): EloquentCollection
    {
        $featured = Article::published()->with(Article::CARD_RELATIONS)->find(SiteSetting::get('home_featured_article_id'));

        $latest = Article::published()->with(Article::CARD_RELATIONS)
            ->when($featured, fn ($query) => $query->whereKeyNot($featured->id))
            ->latest('published_at')
            ->limit($featured ? self::SECTION_SIZE - 1 : self::SECTION_SIZE)
            ->get();

        return $featured ? $latest->prepend($featured) : $latest;
    }

    /** @return EloquentCollection<int, Collection> The chosen collections in the chosen order, topped up with the newest. */
    private function collections(): EloquentCollection
    {
        $ids = array_slice(array_map('intval', (array) SiteSetting::get('home_featured_collection_ids', [])), 0, self::SECTION_SIZE);
        $query = fn () => Collection::published()->with('cover')->withCount(['products' => fn ($q) => $q->published()]);

        $chosen = $query()->whereKey($ids)->get()->sortBy(fn (Collection $collection) => array_search($collection->id, $ids, true))->values();

        $newest = $query()->whereKeyNot($chosen->modelKeys())->latest('published_at')->limit(self::SECTION_SIZE - $chosen->count())->get();

        return $chosen->concat($newest);
    }
}
