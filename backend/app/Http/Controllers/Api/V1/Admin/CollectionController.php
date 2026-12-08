<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\PublishStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CollectionRequest;
use App\Http\Requests\Admin\ProductIndexRequest;
use App\Http\Resources\Admin\CollectionResource;
use App\Models\Collection;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

class CollectionController extends Controller
{
    private const RELATIONS = ['cover', 'products.images.media'];

    public function index(ProductIndexRequest $request): AnonymousResourceCollection
    {
        $collections = Collection::query()
            ->with('cover')
            ->withCount('products')
            ->when($request->searchPattern(), fn ($query, string $pattern) => $query->whereLike('name', $pattern))
            ->when($request->validated('status'), fn ($query, string $status) => $query->where('status', $status))
            ->latest('updated_at')
            ->paginate($request->perPage())
            ->withQueryString();

        return CollectionResource::collection($collections);
    }

    public function store(CollectionRequest $request): CollectionResource
    {
        return CollectionResource::make($this->save(new Collection, $request));
    }

    public function show(Collection $collection): CollectionResource
    {
        return CollectionResource::make($collection->load(self::RELATIONS)->loadCount('products'));
    }

    public function update(CollectionRequest $request, Collection $collection): CollectionResource
    {
        return CollectionResource::make($this->save($collection, $request));
    }

    /** Collections hold no history of their own, so they can always be deleted. Products are untouched. */
    public function destroy(Collection $collection): Response
    {
        $collection->delete();

        return response()->noContent();
    }

    private function save(Collection $collection, CollectionRequest $request): Collection
    {
        $attributes = $request->safe()->except('products');

        // Publishing sets the date once; unpublishing keeps it so re-publishing doesn't reorder lists.
        if ($attributes['status'] === PublishStatus::Published->value && $collection->published_at === null) {
            $attributes['published_at'] = now();
        }

        DB::transaction(function () use ($collection, $attributes, $request): void {
            $collection->fill($attributes);

            if ($collection->exists && ! $collection->isDirty() && $request->has('products')) {
                // Only the products changed: no model event fires, so log the edit (and refresh the site) here.
                $collection->forceFill(['updated_at' => now()])->saveQuietly();
                $collection->recordAdminChange('updated');
            } else {
                $collection->save();
            }

            if ($request->has('products')) {
                $collection->products()->sync(collect($request->validated('products'))->values()->mapWithKeys(
                    fn (int $productId, int $position): array => [$productId => ['display_order' => $position]],
                )->all());
            }
        });

        return $collection->load(self::RELATIONS)->loadCount('products');
    }
}
