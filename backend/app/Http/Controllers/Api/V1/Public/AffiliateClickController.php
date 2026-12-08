<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\Public\RecordAffiliateClickRequest;
use App\Models\AffiliateClick;
use App\Models\AffiliateLink;
use App\Models\Article;
use App\Support\AutomatedTraffic;
use Illuminate\Http\Response;

/**
 * Records that a visitor followed an affiliate link. The link itself points straight at the merchant;
 * this only counts the click. A click is not a purchase. No IP address or user agent is stored.
 */
class AffiliateClickController extends Controller
{
    public function __invoke(RecordAffiliateClickRequest $request): Response
    {
        if (AutomatedTraffic::detect($request)) {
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
            'referrer_host' => AutomatedTraffic::referrerHost($request->string('referrer')->toString()),
            'source' => $request->string('source')->toString(),
        ]);

        return response()->noContent();
    }
}
