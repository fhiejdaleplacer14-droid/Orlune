<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AffiliateLinkRequest;
use App\Http\Resources\Admin\AffiliateLinkResource;
use App\Models\AffiliateLink;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

/** A product's affiliate destinations. Nested under products for listing and creating, shallow otherwise. */
class AffiliateLinkController extends Controller
{
    private const RELATIONS = ['affiliateProgram.merchant'];

    public function index(Product $product): AnonymousResourceCollection
    {
        $links = $product->affiliateLinks()
            ->with(self::RELATIONS)
            ->withCount('affiliateClicks')
            ->orderByDesc('is_primary')
            ->orderBy('id')
            ->get();

        return AffiliateLinkResource::collection($links);
    }

    public function store(AffiliateLinkRequest $request, Product $product): AffiliateLinkResource
    {
        return AffiliateLinkResource::make($this->save($product->affiliateLinks()->make(), $request));
    }

    public function show(AffiliateLink $affiliateLink): AffiliateLinkResource
    {
        return AffiliateLinkResource::make($affiliateLink->load(self::RELATIONS)->loadCount('affiliateClicks'));
    }

    public function update(AffiliateLinkRequest $request, AffiliateLink $affiliateLink): AffiliateLinkResource
    {
        return AffiliateLinkResource::make($this->save($affiliateLink, $request));
    }

    /** Links with click history are kept for analytics: disable them instead. */
    public function destroy(AffiliateLink $affiliateLink): JsonResponse|Response
    {
        if ($affiliateLink->affiliateClicks()->exists()) {
            return response()->json([
                'message' => 'This link has click history. Set it to inactive instead.',
            ], Response::HTTP_CONFLICT);
        }

        $affiliateLink->delete();

        return response()->noContent();
    }

    /** A product has at most one primary link (unique index): making this one primary demotes the other. */
    private function save(AffiliateLink $link, AffiliateLinkRequest $request): AffiliateLink
    {
        DB::transaction(function () use ($link, $request): void {
            $link->fill($request->validated());

            if ($link->is_primary) {
                AffiliateLink::query()
                    ->where('product_id', $link->product_id)
                    ->when($link->exists, fn ($query) => $query->whereKeyNot($link->getKey()))
                    ->where('is_primary', true)
                    ->update(['is_primary' => false]);
            }

            $link->save();
        });

        return $link->load(self::RELATIONS)->loadCount('affiliateClicks');
    }
}
