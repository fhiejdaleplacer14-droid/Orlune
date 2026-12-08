<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Admin\Concerns\GeneratesSlug;
use Illuminate\Foundation\Http\FormRequest;

/** Create or rename a tag. */
class TagRequest extends FormRequest
{
    use GeneratesSlug;

    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, list<mixed>> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:50'],
            'slug' => $this->slugRules('tags', $this->route('tag')),
        ];
    }
}
