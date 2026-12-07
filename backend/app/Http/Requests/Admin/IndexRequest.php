<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

/** Shared list filters for admin index endpoints: text search and pagination. */
class IndexRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return [
            'q' => ['nullable', 'string', 'max:100'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
            'page' => ['nullable', 'integer', 'min:1'],
        ];
    }

    /** LIKE pattern for `q` with the user's own wildcard characters escaped, or null when there is no search. */
    public function searchPattern(): ?string
    {
        $term = trim((string) $this->validated('q'));

        return $term === '' ? null : '%'.addcslashes($term, '\\%_').'%';
    }

    public function perPage(): int
    {
        return (int) ($this->validated('per_page') ?? 25);
    }
}
