<?php

namespace App\Models;

use App\Enums\ArticleStatus;
use App\Enums\ArticleType;
use App\Models\Concerns\Publishable;
use App\Models\Concerns\RecordsAdminChanges;
use App\Models\Concerns\Searchable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable([
    'user_id', 'category_id', 'type', 'title', 'slug', 'excerpt', 'content', 'cover_media_id',
    'meta_title', 'meta_description', 'status', 'published_at',
])]
class Article extends Model
{
    use HasFactory, Publishable, RecordsAdminChanges, Searchable;

    public const WORDS_PER_MINUTE = 200;

    /** Relations needed to render an article card. */
    public const CARD_RELATIONS = ['cover', 'author', 'category'];

    public function scopeInCategory(Builder $query, ?string $slug): Builder
    {
        return $slug ? $query->whereHas('category', fn (Builder $q) => $q->where('slug', $slug)) : $query;
    }

    public function scopeTagged(Builder $query, ?string $slug): Builder
    {
        return $slug ? $query->whereHas('tags', fn (Builder $q) => $q->where('slug', $slug)) : $query;
    }

    protected $hidden = ['search_vector'];

    /** Scheduled articles go live automatically once published_at passes; no cron needed. */
    protected static function publicStatuses(): array
    {
        return [ArticleStatus::Published->value, ArticleStatus::Scheduled->value];
    }

    protected static function booted(): void
    {
        static::saving(function (Article $article) {
            if ($article->isDirty('content')) {
                $words = str_word_count(strip_tags((string) $article->content));
                $article->reading_time_minutes = max(1, (int) ceil($words / self::WORDS_PER_MINUTE));
            }
        });
    }

    protected function casts(): array
    {
        return [
            'type' => ArticleType::class,
            'status' => ArticleStatus::class,
            'published_at' => 'datetime',
            'reading_time_minutes' => 'integer',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /** @return BelongsTo<Category, $this> */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /** @return BelongsTo<Media, $this> */
    public function cover(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'cover_media_id');
    }

    /** @return BelongsToMany<Product, $this> */
    public function products(): BelongsToMany
    {
        return $this->belongsToMany(Product::class, 'article_products')
            ->withPivot('display_order', 'note')
            ->orderByPivot('display_order');
    }

    /** @return BelongsToMany<Tag, $this> */
    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class, 'article_tags');
    }

    /** @return HasMany<AffiliateClick, $this> */
    public function affiliateClicks(): HasMany
    {
        return $this->hasMany(AffiliateClick::class);
    }
}
