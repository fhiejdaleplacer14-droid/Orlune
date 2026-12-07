<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Builder;

/**
 * PostgreSQL full-text search over the generated `search_vector` column.
 * Input goes through websearch_to_tsquery as a bound parameter (no SQL injection).
 */
trait Searchable
{
    public function scopeSearch(Builder $query, ?string $term): Builder
    {
        $term = trim((string) $term);
        if ($term === '') {
            return $query;
        }

        $column = $this->qualifyColumn('search_vector');

        return $query
            ->whereRaw("{$column} @@ websearch_to_tsquery('english', ?)", [$term])
            ->orderByRaw("ts_rank({$column}, websearch_to_tsquery('english', ?)) DESC", [$term]);
    }
}
