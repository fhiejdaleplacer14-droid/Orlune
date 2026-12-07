<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\IndexRequest;
use App\Http\Requests\Admin\MerchantRequest;
use App\Http\Resources\Admin\MerchantResource;
use App\Models\Merchant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class MerchantController extends Controller
{
    public function index(IndexRequest $request): AnonymousResourceCollection
    {
        $merchants = Merchant::query()
            ->with('logo')
            ->withCount('affiliatePrograms')
            ->when($request->searchPattern(), fn ($query, string $pattern) => $query->whereLike('name', $pattern))
            ->orderBy('name')
            ->paginate($request->perPage())
            ->withQueryString();

        return MerchantResource::collection($merchants);
    }

    public function store(MerchantRequest $request): MerchantResource
    {
        $merchant = Merchant::create($request->validated());

        return MerchantResource::make($merchant->load('logo')->loadCount('affiliatePrograms'));
    }

    public function show(Merchant $merchant): MerchantResource
    {
        return MerchantResource::make($merchant->load('logo')->loadCount('affiliatePrograms'));
    }

    public function update(MerchantRequest $request, Merchant $merchant): MerchantResource
    {
        $merchant->update($request->validated());

        return MerchantResource::make($merchant->load('logo')->loadCount('affiliatePrograms'));
    }

    /** Refused while programs exist: set the merchant inactive instead to switch off all its links. */
    public function destroy(Merchant $merchant): JsonResponse|Response
    {
        $merchant->loadCount('affiliatePrograms');

        if ($merchant->affiliate_programs_count > 0) {
            return response()->json([
                'message' => "This merchant has {$merchant->affiliate_programs_count} affiliate program(s). Set it to inactive instead.",
            ], Response::HTTP_CONFLICT);
        }

        $merchant->delete();

        return response()->noContent();
    }
}
