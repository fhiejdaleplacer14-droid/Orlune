<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Resources\Public\CategoryResource;
use App\Models\Category;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CategoryController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return CategoryResource::collection(
            Category::active()
                ->with('image')
                ->withCount(['products' => fn ($q) => $q->published()])
                ->orderBy('name')
                ->get()
        );
    }

    public function show(string $slug): CategoryResource
    {
        return CategoryResource::make(
            Category::active()
                ->where('slug', $slug)
                ->with('image')
                ->withCount(['products' => fn ($q) => $q->published()])
                ->firstOrFail()
        );
    }
}
