<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\AffiliateClick;
use App\Models\Article;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\JsonResponse;

/**
 * Dashboard overview (brief §5.1), from real records only. Clicks are outbound clicks,
 * not purchases: commissions come from each affiliate program's own reporting.
 */
class DashboardController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $mostClicked = Product::query()
            ->popular()
            ->limit(5)
            ->get(['id', 'name', 'slug'])
            ->filter(fn (Product $product): bool => $product->recent_clicks_count > 0)
            ->map(fn (Product $product): array => [
                'id' => $product->id,
                'name' => $product->name,
                'slug' => $product->slug,
                'clicks' => $product->recent_clicks_count,
            ])
            ->values();

        $recentArticles = Article::query()
            ->published()
            ->latest('published_at')
            ->limit(5)
            ->get(['id', 'title', 'slug', 'published_at'])
            ->map(fn (Article $article): array => [
                'id' => $article->id,
                'title' => $article->title,
                'slug' => $article->slug,
                'published_at' => $article->published_at,
            ]);

        return response()->json(['data' => [
            'totals' => [
                'published_products' => Product::query()->published()->count(),
                'articles' => Article::query()->count(),
                'categories' => Category::query()->count(),
                'affiliate_clicks' => AffiliateClick::query()->count(),
            ],
            'most_clicked_products' => [
                'period_days' => Product::POPULARITY_DAYS,
                'items' => $mostClicked,
            ],
            'recent_articles' => $recentArticles,
        ]]);
    }
}
