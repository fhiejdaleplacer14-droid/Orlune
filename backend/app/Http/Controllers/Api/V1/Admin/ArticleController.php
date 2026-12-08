<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Enums\ArticleStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ArticleIndexRequest;
use App\Http\Requests\Admin\ArticleRequest;
use App\Http\Resources\Admin\ArticleResource;
use App\Http\Resources\Public\ArticleResource as PublicArticleResource;
use App\Models\Article;
use App\Models\Product;
use App\Models\Tag;
use App\Support\ArticleHtmlSanitizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ArticleController extends Controller
{
    private const RELATIONS = ['category', 'cover', 'author', 'tags', 'products.images.media'];

    public function index(ArticleIndexRequest $request): AnonymousResourceCollection
    {
        $filters = $request->validated();

        $articles = Article::query()
            ->select(['id', 'user_id', 'category_id', 'type', 'title', 'slug', 'excerpt', 'cover_media_id', 'meta_title', 'meta_description', 'reading_time_minutes', 'status', 'published_at', 'created_at', 'updated_at'])
            ->with(['category', 'cover', 'author'])
            ->withCount('affiliateClicks')
            ->when($request->searchPattern(), fn ($query, string $pattern) => $query->whereLike('title', $pattern))
            ->when($filters['status'] ?? null, fn ($query, string $status) => $query->where('status', $status))
            ->when($filters['type'] ?? null, fn ($query, string $type) => $query->where('type', $type))
            ->when($filters['category_id'] ?? null, fn ($query, int|string $id) => $query->where('category_id', $id))
            ->when($filters['tag_id'] ?? null, fn ($query, int|string $id) => $query->whereHas('tags', fn ($tags) => $tags->whereKey($id)))
            ->latest('updated_at')
            ->paginate($request->perPage())
            ->withQueryString();

        return ArticleResource::collection($articles);
    }

    public function store(ArticleRequest $request, ArticleHtmlSanitizer $sanitizer): ArticleResource
    {
        $article = new Article(['user_id' => Auth::guard('web')->id()]);

        return ArticleResource::make($this->save($article, $request, $sanitizer));
    }

    public function show(Article $article): ArticleResource
    {
        return ArticleResource::make($article->load(self::RELATIONS)->loadCount('affiliateClicks'));
    }

    public function update(ArticleRequest $request, Article $article, ArticleHtmlSanitizer $sanitizer): ArticleResource
    {
        return ArticleResource::make($this->save($article, $request, $sanitizer));
    }

    /**
     * The article exactly as the public article page would receive it, whatever its status,
     * so drafts can be checked before publishing. Admin-only; never cached.
     */
    public function preview(Article $article): PublicArticleResource
    {
        $article->load([
            ...Article::CARD_RELATIONS,
            'tags',
            'products' => fn ($query) => $query->published()->with(Product::CARD_RELATIONS),
        ]);

        return PublicArticleResource::make($article)->additional(['related' => ['articles' => []]]);
    }

    /** Articles that sent clicks to stores keep that history: archive them instead. */
    public function destroy(Article $article): JsonResponse|Response
    {
        if ($article->affiliateClicks()->exists()) {
            return response()->json([
                'message' => 'This article has sent visitors to stores, so its click history is kept. Archive it instead.',
            ], Response::HTTP_CONFLICT);
        }

        $article->delete();

        return response()->noContent();
    }

    private function save(Article $article, ArticleRequest $request, ArticleHtmlSanitizer $sanitizer): Article
    {
        $attributes = $request->safe()->except(['tags', 'products']);
        $attributes['content'] = $sanitizer->clean($attributes['content']);
        $attributes = $this->normalisePublishing($article, $attributes);

        DB::transaction(function () use ($article, $attributes, $request): void {
            $article->fill($attributes);
            $relationsChanged = $request->has('tags') || $request->has('products');

            if ($article->exists && ! $article->isDirty() && $relationsChanged) {
                // Only tags or picks changed: no model event fires, so log the edit (and refresh the site) here.
                $article->forceFill(['updated_at' => now()])->saveQuietly();
                $article->recordAdminChange('updated');
            } else {
                $article->save();
            }

            if ($request->has('tags')) {
                $article->tags()->sync($this->tagIds($request->validated('tags')));
            }

            if ($request->has('products')) {
                $article->products()->sync(collect($request->validated('products'))->values()->mapWithKeys(
                    fn (array $pick, int $position): array => [$pick['product_id'] => [
                        'display_order' => $position,
                        'note' => $pick['note'] ?? null,
                    ]],
                )->all());
            }
        });

        return $article->load(self::RELATIONS)->loadCount('affiliateClicks');
    }

    /**
     * "Published" without a date means now. A published date in the future is a schedule, and a
     * scheduled date that has passed is simply published, so the status always says what readers see.
     *
     * @param  array<string, mixed>  $attributes
     * @return array<string, mixed>
     */
    private function normalisePublishing(Article $article, array $attributes): array
    {
        $status = $attributes['status'];
        $publishedAt = array_key_exists('published_at', $attributes) ? $attributes['published_at'] : $article->published_at;

        if ($status === ArticleStatus::Published->value && blank($publishedAt)) {
            $attributes['published_at'] = now();
        } elseif ($status === ArticleStatus::Published->value && now()->lt($publishedAt)) {
            $attributes['status'] = ArticleStatus::Scheduled->value;
        }

        return $attributes;
    }

    /**
     * Existing tags are matched by slug, so "Capsule wardrobe" reuses "Capsule Wardrobe".
     *
     * @param  list<string>  $names
     * @return list<int>
     */
    private function tagIds(array $names): array
    {
        return collect($names)
            ->map(fn (string $name): string => trim($name))
            ->filter(fn (string $name): bool => Str::slug($name) !== '')
            ->map(fn (string $name): int => Tag::query()->firstOrCreate(['slug' => Str::slug($name)], ['name' => $name])->id)
            ->unique()
            ->values()
            ->all();
    }
}
