<?php

namespace App\Models;

use App\Enums\ActiveStatus;
use App\Models\Concerns\RecordsAdminChanges;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['product_id', 'affiliate_program_id', 'destination_url', 'tracking_label', 'is_primary', 'status'])]
class AffiliateLink extends Model
{
    use HasFactory, RecordsAdminChanges;

    protected function casts(): array
    {
        return [
            'is_primary' => 'boolean',
            'status' => ActiveStatus::class,
        ];
    }

    public function activityLabel(): string
    {
        return 'Link to '.(parse_url($this->destination_url, PHP_URL_HOST) ?: $this->destination_url);
    }

    /** Active link whose program and merchant are also active. */
    public function scopeUsable(Builder $query): Builder
    {
        return $query
            ->where('affiliate_links.status', ActiveStatus::Active)
            ->whereHas('affiliateProgram', fn (Builder $q) => $q
                ->where('status', ActiveStatus::Active)
                ->whereHas('merchant', fn (Builder $m) => $m->where('status', ActiveStatus::Active)));
    }

    /** @return BelongsTo<Product, $this> */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /** @return BelongsTo<AffiliateProgram, $this> */
    public function affiliateProgram(): BelongsTo
    {
        return $this->belongsTo(AffiliateProgram::class);
    }

    /** @return HasMany<AffiliateClick, $this> */
    public function affiliateClicks(): HasMany
    {
        return $this->hasMany(AffiliateClick::class);
    }
}
