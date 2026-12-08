<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\Public\RecordAffiliateClickRequest;
use App\Models\AffiliateClick;
use App\Models\AffiliateLink;
use App\Models\Article;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

/**
 * Records that a visitor followed an affiliate link. The link itself points straight at the merchant;
 * this only counts the click. A click is not a purchase. No IP address or user agent is stored.
 */
class AffiliateClickController extends Controller
{
    private const BOT_PATTERN = '/bot|crawl|spider|slurp|facebookexternalhit|preview|headless|lighthouse/i';

    public function __invoke(RecordAffiliateClickRequest $request): Response
    {
        if ($this->isAutomated($request)) {
            return response()->noContent();
        }

        $link = AffiliateLink::query()
            ->usable()
            ->whereKey($request->integer('offer_id'))
            ->whereHas('product', fn ($query) => $query->published())
            ->firstOrFail();

        AffiliateClick::create([
            'product_id' => $link->product_id,
            'affiliate_link_id' => $link->id,
            'article_id' => $request->filled('article')
                ? Article::query()->published()->where('slug', $request->string('article'))->value('id')
                : null,
            'clicked_at' => now(),
            'referrer_host' => $this->referrerHost($request->string('referrer')->toString()),
            'source' => $request->string('source')->toString(),
        ]);

        return response()->noContent();
    }

    private function isAutomated(Request $request): bool
    {
        $agent = (string) $request->userAgent();

        return $agent === '' || preg_match(self::BOT_PATTERN, $agent) === 1;
    }

    /** Only the host of the page that sent the visitor to ORLUNE (e.g. "www.pinterest.com"), never the full URL. */
    private function referrerHost(string $referrer): ?string
    {
        $host = parse_url($referrer, PHP_URL_HOST);

        return is_string($host) && $host !== '' ? mb_substr(mb_strtolower($host), 0, 255) : null;
    }
}
