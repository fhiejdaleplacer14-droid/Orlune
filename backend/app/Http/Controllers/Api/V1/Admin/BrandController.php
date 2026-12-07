<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\BrandRequest;
use App\Http\Requests\Admin\IndexRequest;
use App\Http\Resources\Admin\BrandResource;
use App\Models\Brand;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class BrandController extends Controller
{
    public function index(IndexRequest $request): AnonymousResourceCollection
    {
        $brands = Brand::query()
            ->with('logo')
            ->withCount('products')
            ->when($request->searchPattern(), fn ($query, string $pattern) => $query->whereLike('name', $pattern))
            ->orderBy('name')
            ->paginate($request->perPage())
            ->withQueryString();

        return BrandResource::collection($brands);
    }

    public function store(BrandRequest $request): BrandResource
    {
        $brand = Brand::create($request->validated());

        return BrandResource::make($brand->load('logo')->loadCount('products'));
    }

    public function show(Brand $brand): BrandResource
    {
        return BrandResource::make($brand->load('logo')->loadCount('products'));
    }

    public function update(BrandRequest $request, Brand $brand): BrandResource
    {
        $brand->update($request->validated());

        return BrandResource::make($brand->load('logo')->loadCount('products'));
    }

    /** Refused while products belong to the brand: reassign them first. */
    public function destroy(Brand $brand): JsonResponse|Response
    {
        $brand->loadCount('products');

        if ($brand->products_count > 0) {
            return response()->json([
                'message' => "Reassign this brand's {$brand->products_count} product(s) first.",
            ], Response::HTTP_CONFLICT);
        }

        $brand->delete();

        return response()->noContent();
    }
}
