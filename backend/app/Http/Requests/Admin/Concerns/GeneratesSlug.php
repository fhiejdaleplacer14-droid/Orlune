<?php

namespace App\Http\Requests\Admin\Concerns;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/** Fills a blank `slug` from the name before validation, and validates slugs the same way everywhere. */
trait GeneratesSlug
{
    protected function prepareForValidation(): void
    {
        $source = $this->input($this->slugSource());

        if (blank($this->input('slug')) && is_string($source)) {
            $this->merge(['slug' => Str::slug($source)]);
        }
    }

    protected function slugSource(): string
    {
        return 'name';
    }

    /** @return list<mixed> */
    protected function slugRules(string $table, ?Model $ignore): array
    {
        return [
            'required',
            'string',
            'max:255',
            'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/',
            Rule::unique($table, 'slug')->ignore($ignore),
        ];
    }
}
