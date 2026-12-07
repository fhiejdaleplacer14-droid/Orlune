<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CategoryRequest;
use App\Http\Requests\Admin\IndexRequest;
use App\Http\Resources\Admin\CategoryResource;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class CategoryController extends Controller
{
    private const COUNTS = ['products', 'articles'];

    public function index(IndexRequest $request): AnonymousResourceCollection
    {
        $categories = Category::query()
            ->with('image')
            ->withCount(self::COUNTS)
            ->when($request->searchPattern(), fn ($query, string $pattern) => $query->whereLike('name', $pattern))
            ->orderBy('name')
            ->paginate($request->perPage())
            ->withQueryString();

        return CategoryResource::collection($categories);
    }

    public function store(CategoryRequest $request): CategoryResource
    {
        $category = Category::create($request->validated());

        return CategoryResource::make($category->load('image')->loadCount(self::COUNTS));
    }

    public function show(Category $category): CategoryResource
    {
        return CategoryResource::make($category->load('image')->loadCount(self::COUNTS));
    }

    public function update(CategoryRequest $request, Category $category): CategoryResource
    {
        $category->update($request->validated());

        return CategoryResource::make($category->load('image')->loadCount(self::COUNTS));
    }

    /** Refused while products or articles still use the category: they must be moved first. */
    public function destroy(Category $category): JsonResponse|Response
    {
        $category->loadCount(self::COUNTS);

        if ($category->products_count > 0 || $category->articles_count > 0) {
            return response()->json([
                'message' => "Move this category's {$category->products_count} product(s) and {$category->articles_count} article(s) to another category first.",
            ], Response::HTTP_CONFLICT);
        }

        $category->delete();

        return response()->noContent();
    }
}
