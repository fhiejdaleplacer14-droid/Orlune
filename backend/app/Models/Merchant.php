<?php

namespace App\Models;

use App\Enums\ActiveStatus;
use App\Models\Concerns\RecordsAdminChanges;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['name', 'slug', 'website_url', 'logo_media_id', 'status'])]
class Merchant extends Model
{
    use HasFactory, RecordsAdminChanges;

    protected function casts(): array
    {
        return ['status' => ActiveStatus::class];
    }

    /** @return BelongsTo<Media, $this> */
    public function logo(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'logo_media_id');
    }

    /** @return HasMany<AffiliateProgram, $this> */
    public function affiliatePrograms(): HasMany
    {
        return $this->hasMany(AffiliateProgram::class);
    }
}
