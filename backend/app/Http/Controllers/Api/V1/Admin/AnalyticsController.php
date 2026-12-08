<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AnalyticsRequest;
use App\Models\Article;
use App\Models\Product;
use Carbon\CarbonImmutable;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Analytics reports (brief §5.9) for a date range, from database rows only.
 * Views come from `page_view_days`, clicks from `affiliate_clicks`. A click means a visitor
 * opened a store; it says nothing about purchases, which only the store's own reports show.
 */
class AnalyticsController extends Controller
{
    private const TOP = 10;

    private CarbonImmutable $from;

    private CarbonImmutable $to;

    public function __invoke(AnalyticsRequest $request): JsonResponse
    {
        [$this->from, $this->to] = $request->range();

        $productViews = $this->viewsBySubject('product');
        $productClicks = $this->clicks()->whereNotNull('product_id')->groupBy('product_id')
            ->selectRaw('product_id, count(*) as clicks')->pluck('clicks', 'product_id')->map(fn ($n) => (int) $n);

        return response()->json(['data' => [
            'range' => [
                'from' => $this->from->toDateString(),
                'to' => $this->to->toDateString(),
                'days' => (int) $this->from->diffInDays($this->to) + 1,
                'timezone' => config('services.reporting.timezone'),
            ],
            'totals' => [
                'page_views' => (int) $this->views()->sum('views'),
                'product_views' => (int) $this->views()->where('page_type', 'product')->sum('views'),
                'article_views' => (int) $this->views()->where('page_type', 'article')->sum('views'),
                'clicks' => $this->clicks()->count(),
            ],
            'daily' => $this->daily(),
            'top_viewed_products' => $this->products($productViews->sortDesc()->keys(), $productViews, $productClicks),
            'top_clicked_products' => $this->products($productClicks->sortDesc()->keys(), $productViews, $productClicks),
            'articles' => $this->articles(),
            'sources' => $this->sources(),
        ]]);
    }

    private function views(): Builder
    {
        return DB::table('page_view_days')->whereBetween('day', [$this->from->toDateString(), $this->to->toDateString()]);
    }

    /** Clicks inside the range's calendar days, compared in UTC because bindings carry no time zone. */
    private function clicks(): Builder
    {
        return DB::table('affiliate_clicks')
            ->where('clicked_at', '>=', $this->from->utc())
            ->where('clicked_at', '<', $this->to->addDay()->utc());
    }

    /** @return Collection<int, int> views keyed by subject id */
    private function viewsBySubject(string $type): Collection
    {
        return $this->views()->where('page_type', $type)->whereNotNull('subject_id')->groupBy('subject_id')
            ->selectRaw('subject_id, sum(views) as views')->pluck('views', 'subject_id')->map(fn ($n) => (int) $n);
    }

    /** @return list<array{date: string, views: int, clicks: int}> one entry per day, zeros included */
    private function daily(): array
    {
        $views = $this->views()->groupBy('day')->selectRaw('day, sum(views) as views')->pluck('views', 'day');
        $clicks = $this->clicks()
            ->selectRaw('(clicked_at AT TIME ZONE ?)::date as day, count(*) as clicks', [config('services.reporting.timezone')])
            ->groupByRaw('1')
            ->pluck('clicks', 'day');

        $days = [];
        for ($day = $this->from; $day->lte($this->to); $day = $day->addDay()) {
            $date = $day->toDateString();
            $days[] = ['date' => $date, 'views' => (int) ($views[$date] ?? 0), 'clicks' => (int) ($clicks[$date] ?? 0)];
        }

        return $days;
    }

    /**
     * @param  Collection<int, int|string>  $orderedIds
     * @param  Collection<int, int>  $views
     * @param  Collection<int, int>  $clicks
     * @return list<array<string, mixed>>
     */
    private function products(Collection $orderedIds, Collection $views, Collection $clicks): array
    {
        $ids = $orderedIds->take(self::TOP)->map(fn ($id) => (int) $id)->values();
        $products = Product::query()->whereKey($ids)->get(['id', 'name', 'slug'])->keyBy('id');

        return $ids->filter(fn (int $id) => $products->has($id))->map(fn (int $id): array => [
            'id' => $id,
            'name' => $products[$id]->name,
            'slug' => $products[$id]->slug,
            'views' => $views[$id] ?? 0,
            'clicks' => $clicks[$id] ?? 0,
        ])->values()->all();
    }

    /** @return list<array<string, mixed>> articles by views, with the store clicks each one sent */
    private function articles(): array
    {
        $views = $this->viewsBySubject('article');
        $clicks = $this->clicks()->whereNotNull('article_id')->groupBy('article_id')
            ->selectRaw('article_id, count(*) as clicks')->pluck('clicks', 'article_id')->map(fn ($n) => (int) $n);

        $ids = $views->keys()->merge($clicks->keys())->map(fn ($id) => (int) $id)->unique();
        $articles = Article::query()->whereKey($ids)->get(['id', 'title', 'slug'])->keyBy('id');

        return $ids->filter(fn (int $id) => $articles->has($id))
            ->map(fn (int $id): array => [
                'id' => $id,
                'title' => $articles[$id]->title,
                'slug' => $articles[$id]->slug,
                'views' => $views[$id] ?? 0,
                'clicks' => $clicks[$id] ?? 0,
            ])
            ->sortBy([['views', 'desc'], ['clicks', 'desc']])
            ->take(self::TOP)
            ->values()
            ->all();
    }

    /** @return list<array{host: string|null, views: int, clicks: int}> where visitors came from; null = direct or unknown */
    private function sources(): array
    {
        $views = $this->views()->groupBy('referrer_host')->selectRaw('referrer_host as host, sum(views) as total')->get();
        $clicks = $this->clicks()->groupBy('referrer_host')->selectRaw('referrer_host as host, count(*) as total')->get();

        $rows = [];
        foreach (['views' => $views, 'clicks' => $clicks] as $measure => $results) {
            foreach ($results as $result) {
                // "www.pinterest.com" and "pinterest.com" are the same source.
                $host = $result->host === null ? null : preg_replace('/^www\./', '', $result->host);
                $key = $host ?? '';
                $rows[$key] ??= ['host' => $host, 'views' => 0, 'clicks' => 0];
                $rows[$key][$measure] += (int) $result->total;
            }
        }

        return collect($rows)->sortBy([['views', 'desc'], ['clicks', 'desc']])->take(self::TOP)->values()->all();
    }
}
