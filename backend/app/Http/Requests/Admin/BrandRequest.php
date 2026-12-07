<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\Admin\Concerns\GeneratesSlug;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Create and full update (PUT) of a brand. */
class BrandRequest extends FormRequest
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
            'name' => ['required', 'string', 'max:255'],
            'slug' => $this->slugRules('brands', $this->route('brand')),
            'description' => ['nullable', 'string', 'max:5000'],
            'logo_media_id' => ['nullable', 'integer', Rule::exists('media', 'id')],
        ];
    }
}
