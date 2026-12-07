<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\PublishStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ProductIndexRequest;
use App\Http\Requests\Admin\ProductRequest;
use App\Http\Resources\Admin\ProductResource;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

class ProductController extends Controller
{
    private const RELATIONS = ['category', 'brand', 'images.media'];

    public function index(ProductIndexRequest $request): AnonymousResourceCollection
    {
        $filters = $request->validated();

        $products = Product::query()
            ->with(self::RELATIONS)
            ->withCount('affiliateLinks')
            ->when($request->searchPattern(), fn ($query, string $pattern) => $query->whereLike('name', $pattern))
            ->when($filters['status'] ?? null, fn ($query, string $status) => $query->where('status', $status))
            ->when($filters['category_id'] ?? null, fn ($query, int|string $id) => $query->where('category_id', $id))
            ->when($filters['brand_id'] ?? null, fn ($query, int|string $id) => $query->where('brand_id', $id))
            ->latest('updated_at')
            ->paginate($request->perPage())
            ->withQueryString();

        return ProductResource::collection($products);
    }

    public function store(ProductRequest $request): ProductResource
    {
        return ProductResource::make($this->save(new Product, $request));
    }

    public function show(Product $product): ProductResource
    {
        return ProductResource::make($product->load(self::RELATIONS)->loadCount('affiliateLinks'));
    }

    public function update(ProductRequest $request, Product $product): ProductResource
    {
        return ProductResource::make($this->save($product, $request));
    }

    /**
     * Only products nothing depends on can be deleted. Anything with click history or used in
     * articles or collections must be archived instead, so analytics and content stay intact.
     */
    public function destroy(Product $product): JsonResponse|Response
    {
        $product->loadCount(['affiliateClicks', 'articles', 'collections']);

        if ($product->affiliate_clicks_count + $product->articles_count + $product->collections_count > 0) {
            return response()->json([
                'message' => 'This product has click history or appears in articles or collections. Archive it instead.',
            ], Response::HTTP_CONFLICT);
        }

        $product->delete();

        return response()->noContent();
    }

    /** Saves the product and, when `images` was sent, replaces its gallery in the given order. */
    private function save(Product $product, ProductRequest $request): Product
    {
        $attributes = $request->safe()->except('images');

        // Publishing without a date means "publish now". A future date schedules it.
        $publishedAt = array_key_exists('published_at', $attributes) ? $attributes['published_at'] : $product->published_at;
        if ($attributes['status'] === PublishStatus::Published->value && blank($publishedAt)) {
            $attributes['published_at'] = now();
        }

        DB::transaction(function () use ($product, $attributes, $request): void {
            $product->fill($attributes)->save();

            if ($request->has('images')) {
                $product->images()->delete();
                $product->images()->createMany(collect($request->validated('images'))->values()->map(
                    fn (array $image, int $position): array => [
                        'media_id' => $image['media_id'],
                        'alt_text' => $image['alt_text'] ?? null,
                        'display_order' => $position,
                    ],
                )->all());
            }
        });

        return $product->load(self::RELATIONS)->loadCount('affiliateLinks');
    }
}
