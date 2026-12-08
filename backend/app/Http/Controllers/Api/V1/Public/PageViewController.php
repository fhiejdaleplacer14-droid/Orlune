<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\Public\RecordPageViewRequest;
use App\Models\Article;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Collection;
use App\Models\Product;
use App\Support\AutomatedTraffic;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

/**
 * Counts one page view into today's total for that page and source site. Nothing identifies
 * the visitor: no IP, cookie, user agent or visitor ID is stored. Bots and unknown or
 * unpublished pages are ignored, and the answer is always 204 so the beacon never retries.
 */
class PageViewController extends Controller
{
    public function __invoke(RecordPageViewRequest $request): Response
    {
        if (AutomatedTraffic::detect($request)) {
            return response()->noContent();
        }

        $type = $request->string('type')->toString();
        $subjectId = null;

        if (in_array($type, RecordPageViewRequest::DETAIL_TYPES, true)) {
            $subjectId = $this->publishedId($type, $request->string('slug')->toString());
            if ($subjectId === null) {
                return response()->noContent();
            }
        }

        $day = now(config('services.reporting.timezone'))->toDateString();
        $referrerHost = AutomatedTraffic::referrerHost($request->string('referrer')->toString());

        // One atomic upsert: the unique index treats NULLs as equal, so list pages and direct visits share a row.
        DB::statement(
            'INSERT INTO page_view_days (day, page_type, subject_id, referrer_host, views) VALUES (?, ?, ?, ?, 1)
             ON CONFLICT (day, page_type, subject_id, referrer_host) DO UPDATE SET views = page_view_days.views + 1',
            [$day, $type, $subjectId, $referrerHost],
        );

        return response()->noContent();
    }

    private function publishedId(string $type, string $slug): ?int
    {
        $query = match ($type) {
            'product' => Product::query()->published(),
            'article' => Article::query()->published(),
            'collection' => Collection::query()->published(),
            'category' => Category::query()->active(),
            'brand' => Brand::query(),
        };

        $id = $query->where('slug', $slug)->value('id');

        return $id === null ? null : (int) $id;
    }
}
