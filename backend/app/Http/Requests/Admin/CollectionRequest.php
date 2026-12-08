<?php

namespace App\Http\Requests\Admin;

use App\Enums\PublishStatus;
use App\Http\Requests\Admin\Concerns\GeneratesSlug;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Create and full update (PUT) of a collection. `products` lists product ids in display order. */
class CollectionRequest extends FormRequest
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
            'slug' => $this->slugRules('collections', $this->route('collection')),
            'description' => ['nullable', 'string', 'max:5000'],
            'cover_media_id' => ['nullable', 'integer', Rule::exists('media', 'id')],
            'meta_title' => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string', 'max:320'],
            'status' => ['required', Rule::enum(PublishStatus::class)],
            'products' => ['array', 'max:100'],
            'products.*' => ['required', 'integer', 'distinct', Rule::exists('products', 'id')],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return ['products.*.distinct' => 'Each product can only appear once in a collection.'];
    }
}
