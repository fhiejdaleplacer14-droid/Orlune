<?php

namespace App\Http\Requests\Admin;

use App\Enums\CategoryStatus;
use App\Http\Requests\Admin\Concerns\GeneratesSlug;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Create and full update (PUT) of a category. */
class CategoryRequest extends FormRequest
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
            'slug' => $this->slugRules('categories', $this->route('category')),
            'description' => ['nullable', 'string', 'max:5000'],
            'image_media_id' => ['nullable', 'integer', Rule::exists('media', 'id')],
            'status' => ['required', Rule::enum(CategoryStatus::class)],
            'meta_title' => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string', 'max:320'],
        ];
    }
}
