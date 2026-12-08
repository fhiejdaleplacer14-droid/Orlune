<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\IndexRequest;
use App\Http\Requests\Admin\TagRequest;
use App\Http\Resources\Admin\TagResource;
use App\Models\Tag;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class TagController extends Controller
{
    public function index(IndexRequest $request): AnonymousResourceCollection
    {
        $tags = Tag::query()
            ->withCount('articles')
            ->when($request->searchPattern(), fn ($query, string $pattern) => $query->whereLike('name', $pattern))
            ->orderBy('name')
            ->paginate($request->perPage())
            ->withQueryString();

        return TagResource::collection($tags);
    }

    public function store(TagRequest $request): TagResource
    {
        return TagResource::make(Tag::create($request->validated())->loadCount('articles'));
    }

    public function show(Tag $tag): TagResource
    {
        return TagResource::make($tag->loadCount('articles'));
    }

    public function update(TagRequest $request, Tag $tag): TagResource
    {
        $tag->update($request->validated());

        return TagResource::make($tag->loadCount('articles'));
    }

    /** Removes the tag from its articles; the articles themselves are untouched. */
    public function destroy(Tag $tag): Response
    {
        $tag->delete();

        return response()->noContent();
    }
}
