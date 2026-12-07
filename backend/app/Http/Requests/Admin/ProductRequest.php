<?php

namespace App\Http\Requests\Admin;

use App\Enums\PublishStatus;
use App\Http\Requests\Admin\Concerns\GeneratesSlug;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Create and full update (PUT) of a product.
 * `images` (optional) replaces the gallery in the given order; omit it to leave the gallery unchanged.
 */
class ProductRequest extends FormRequest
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
            'category_id' => ['required', 'integer', Rule::exists('categories', 'id')],
            'brand_id' => ['nullable', 'integer', Rule::exists('brands', 'id')],
            'name' => ['required', 'string', 'max:255'],
            'slug' => $this->slugRules('products', $this->route('product')),
            'short_description' => ['required', 'string', 'max:300'],
            'description' => ['required', 'string', 'max:20000'],
            'editorial_review' => ['nullable', 'string', 'max:20000'],

            'specifications' => ['array', 'max:30'],
            'specifications.*' => ['array:label,value'],
            'specifications.*.label' => ['required', 'string', 'max:100'],
            'specifications.*.value' => ['required', 'string', 'max:255'],
            'pros' => ['array', 'max:10'],
            'pros.*' => ['required', 'string', 'max:255'],
            'cons' => ['array', 'max:10'],
            'cons.*' => ['required', 'string', 'max:255'],

            'rating' => ['nullable', 'integer', 'between:1,10'],
            'meta_title' => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string', 'max:320'],
            'status' => ['required', Rule::enum(PublishStatus::class)],
            'published_at' => ['nullable', 'date'],

            'images' => ['array', 'max:20'],
            'images.*' => ['array:media_id,alt_text'],
            'images.*.media_id' => ['required', 'integer', 'distinct', Rule::exists('media', 'id')],
            'images.*.alt_text' => ['nullable', 'string', 'max:255'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'images.*.media_id.distinct' => 'Each image can only appear once in the gallery.',
        ];
    }
}
