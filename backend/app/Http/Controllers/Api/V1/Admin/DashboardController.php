<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\AdminActivity;
use App\Models\AffiliateClick;
use App\Models\Article;
use App\Models\Category;
use App\Models\ContactMessage;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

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
                'page_views_30_days' => (int) DB::table('page_view_days')
                    ->where('day', '>=', now(config('services.reporting.timezone'))->subDays(29)->toDateString())
                    ->sum('views'),
                'unread_messages' => ContactMessage::query()->whereNull('read_at')->count(),
            ],
            'most_clicked_products' => [
                'period_days' => Product::POPULARITY_DAYS,
                'items' => $mostClicked,
            ],
            'recent_articles' => $recentArticles,
            'recent_activity' => $this->recentActivity(),
        ]]);
    }

    /** @return list<array<string, mixed>> the latest admin changes, newest first */
    private function recentActivity(): array
    {
        return AdminActivity::query()
            ->with('user:id,name')
            ->latest('id')
            ->limit(10)
            ->get()
            ->map(fn (AdminActivity $activity): array => [
                'id' => $activity->id,
                'action' => $activity->action,
                'subject_type' => $activity->subject_type,
                'subject_id' => $activity->subject_id,
                'subject_label' => $activity->subject_label,
                'user' => $activity->user?->name,
                'created_at' => $activity->created_at,
            ])
            ->all();
    }
}
