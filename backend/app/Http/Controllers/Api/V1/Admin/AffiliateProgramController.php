<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AffiliateProgramRequest;
use App\Http\Requests\Admin\IndexRequest;
use App\Http\Resources\Admin\AffiliateProgramResource;
use App\Models\AffiliateProgram;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class AffiliateProgramController extends Controller
{
    public function index(IndexRequest $request): AnonymousResourceCollection
    {
        $programs = AffiliateProgram::query()
            ->with('merchant')
            ->withCount('affiliateLinks')
            ->when($request->searchPattern(), fn ($query, string $pattern) => $query->whereLike('program_name', $pattern))
            ->orderBy('program_name')
            ->paginate($request->perPage())
            ->withQueryString();

        return AffiliateProgramResource::collection($programs);
    }

    public function store(AffiliateProgramRequest $request): AffiliateProgramResource
    {
        $program = AffiliateProgram::create($request->validated());

        return AffiliateProgramResource::make($program->load('merchant')->loadCount('affiliateLinks'));
    }

    public function show(AffiliateProgram $affiliateProgram): AffiliateProgramResource
    {
        return AffiliateProgramResource::make($affiliateProgram->load('merchant')->loadCount('affiliateLinks'));
    }

    public function update(AffiliateProgramRequest $request, AffiliateProgram $affiliateProgram): AffiliateProgramResource
    {
        $affiliateProgram->update($request->validated());

        return AffiliateProgramResource::make($affiliateProgram->load('merchant')->loadCount('affiliateLinks'));
    }

    /** Refused while product links use the program: set it inactive instead. */
    public function destroy(AffiliateProgram $affiliateProgram): JsonResponse|Response
    {
        $affiliateProgram->loadCount('affiliateLinks');

        if ($affiliateProgram->affiliate_links_count > 0) {
            return response()->json([
                'message' => "This program is used by {$affiliateProgram->affiliate_links_count} product link(s). Set it to inactive instead.",
            ], Response::HTTP_CONFLICT);
        }

        $affiliateProgram->delete();

        return response()->noContent();
    }
}
