<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Builder;

/**
 * Single definition of "publicly visible". Every public query must use published().
 * Visible = status is in publicStatuses() AND published_at is set and not in the future.
 */
trait Publishable
{
    /** @return list<string> */
    protected static function publicStatuses(): array
    {
        return ['published'];
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query
            ->whereIn($this->qualifyColumn('status'), static::publicStatuses())
            ->whereNotNull($this->qualifyColumn('published_at'))
            ->where($this->qualifyColumn('published_at'), '<=', now());
    }

    public function isPubliclyVisible(): bool
    {
        return in_array($this->status->value, static::publicStatuses(), true)
            && $this->published_at !== null
            && $this->published_at->lte(now());
    }
}
