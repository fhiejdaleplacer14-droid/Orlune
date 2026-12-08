<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Resources\Public\BrandResource;
use App\Models\Brand;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class BrandController extends Controller
{
    /** Only brands that have at least one published product. */
    public function index(): AnonymousResourceCollection
    {
        return BrandResource::collection(
            Brand::query()
                ->whereHas('products', fn ($q) => $q->published())
                ->with('logo')
                ->withCount(['products' => fn ($q) => $q->published()])
                ->orderBy('name')
                ->get()
        );
    }

    /** One brand, only while it has at least one published product. */
    public function show(string $slug): BrandResource
    {
        return BrandResource::make(
            Brand::query()
                ->where('slug', $slug)
                ->whereHas('products', fn ($q) => $q->published())
                ->with('logo')
                ->withCount(['products' => fn ($q) => $q->published()])
                ->firstOrFail()
        );
    }
}
