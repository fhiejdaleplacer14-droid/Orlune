<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\Public\PaginationRequest;
use App\Http\Resources\Public\CollectionResource;
use App\Models\Collection;
use App\Models\Product;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CollectionController extends Controller
{
    public function index(PaginationRequest $request): AnonymousResourceCollection
    {
        return CollectionResource::collection(
            Collection::published()
                ->with('cover')
                ->withCount(['products' => fn ($q) => $q->published()])
                ->latest('published_at')
                ->paginate($request->validated('per_page') ?? 12)
                ->withQueryString()
        );
    }

    public function show(string $slug): CollectionResource
    {
        $collection = Collection::published()
            ->where('slug', $slug)
            ->with([
                'cover',
                'products' => fn ($q) => $q->published()->with(Product::CARD_RELATIONS),
            ])
            ->firstOrFail();

        return CollectionResource::make($collection)->additional(['related' => [
            'collections' => CollectionResource::collection(
                Collection::published()->whereKeyNot($collection->id)->with('cover')
                    ->latest('published_at')->limit(3)->get()
            ),
        ]]);
    }
}
