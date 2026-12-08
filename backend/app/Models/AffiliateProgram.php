<?php

namespace App\Models;

use App\Enums\ActiveStatus;
use App\Models\Concerns\RecordsAdminChanges;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['merchant_id', 'program_name', 'region', 'tracking_configuration', 'disclosure_text', 'status'])]
class AffiliateProgram extends Model
{
    use HasFactory, RecordsAdminChanges;

    protected function casts(): array
    {
        return [
            'tracking_configuration' => 'array',
            'status' => ActiveStatus::class,
        ];
    }

    public function activityLabel(): string
    {
        return $this->program_name;
    }

    /** @return BelongsTo<Merchant, $this> */
    public function merchant(): BelongsTo
    {
        return $this->belongsTo(Merchant::class);
    }

    /** @return HasMany<AffiliateLink, $this> */
    public function affiliateLinks(): HasMany
    {
        return $this->hasMany(AffiliateLink::class);
    }
}
