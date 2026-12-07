<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\Public\ArticleIndexRequest;
use App\Http\Resources\Public\ArticleCardResource;
use App\Http\Resources\Public\ArticleResource;
use App\Models\Article;
use App\Models\Product;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ArticleController extends Controller
{
    public function index(ArticleIndexRequest $request): AnonymousResourceCollection
    {
        $filters = $request->validated();

        $query = Article::query()
            ->published()
            ->with(Article::CARD_RELATIONS)
            ->when($filters['type'] ?? null, fn ($q, $type) => $q->where('type', $type))
            ->inCategory($filters['category'] ?? null)
            ->tagged($filters['tag'] ?? null)
            ->search($filters['q'] ?? null);

        if (! isset($filters['q'])) {
            $query->latest('published_at');
        }

        return ArticleCardResource::collection(
            $query->paginate($filters['per_page'] ?? 12)->withQueryString()
        );
    }

    public function show(string $slug): ArticleResource
    {
        $article = Article::query()
            ->published()
            ->where('slug', $slug)
            ->with([
                ...Article::CARD_RELATIONS,
                'tags',
                // Only published products may appear inside a public article.
                'products' => fn ($q) => $q->published()->with(Product::CARD_RELATIONS),
            ])
            ->firstOrFail();

        return ArticleResource::make($article)->additional(['related' => [
            'articles' => ArticleCardResource::collection(
                Article::published()
                    ->where('type', $article->type)
                    ->whereKeyNot($article->id)
                    ->with(Article::CARD_RELATIONS)
                    ->latest('published_at')
                    ->limit(3)
                    ->get()
            ),
        ]]);
    }
}
