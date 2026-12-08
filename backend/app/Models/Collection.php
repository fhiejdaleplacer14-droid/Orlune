<?php

namespace App\Models;

use App\Enums\PublishStatus;
use App\Models\Concerns\Publishable;
use App\Models\Concerns\RecordsAdminChanges;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/** A curated product collection (not to be confused with Laravel's Collection class). */
#[Fillable(['name', 'slug', 'description', 'cover_media_id', 'meta_title', 'meta_description', 'status', 'published_at'])]
class Collection extends Model
{
    use HasFactory, Publishable, RecordsAdminChanges;

    protected function casts(): array
    {
        return [
            'status' => PublishStatus::class,
            'published_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<Media, $this> */
    public function cover(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'cover_media_id');
    }

    /** @return BelongsToMany<Product, $this> */
    public function products(): BelongsToMany
    {
        return $this->belongsToMany(Product::class, 'collection_products')
            ->withPivot('display_order')
            ->orderByPivot('display_order');
    }
}
