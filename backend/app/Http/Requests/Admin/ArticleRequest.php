<?php

namespace App\Http\Requests\Admin;

use App\Enums\ArticleStatus;
use App\Enums\ArticleType;
use App\Http\Requests\Admin\Concerns\GeneratesSlug;
use App\Support\ArticleHtmlSanitizer;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Create and full update (PUT) of an article.
 * `tags` are names (new ones are created); `products` are the recommended picks in display order.
 * Scheduling needs a future `published_at`.
 */
class ArticleRequest extends FormRequest
{
    use GeneratesSlug;

    public function authorize(): bool
    {
        return true;
    }

    protected function slugSource(): string
    {
        return 'title';
    }

    /** @return array<string, list<mixed>> */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'slug' => $this->slugRules('articles', $this->route('article')),
            'type' => ['required', Rule::enum(ArticleType::class)],
            'category_id' => ['nullable', 'integer', Rule::exists('categories', 'id')],
            'excerpt' => ['required', 'string', 'max:500'],
            'content' => ['required', 'string', 'max:'.ArticleHtmlSanitizer::MAX_LENGTH],
            'cover_media_id' => ['nullable', 'integer', Rule::exists('media', 'id')],
            'meta_title' => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string', 'max:320'],
            'status' => ['required', Rule::enum(ArticleStatus::class)],
            'published_at' => [
                'nullable',
                'date',
                Rule::requiredIf($this->input('status') === ArticleStatus::Scheduled->value),
                ...($this->input('status') === ArticleStatus::Scheduled->value ? ['after:now'] : []),
            ],

            'tags' => ['array', 'max:20'],
            'tags.*' => ['required', 'string', 'max:50', 'distinct:ignore_case'],

            'products' => ['array', 'max:30'],
            'products.*' => ['array:product_id,note'],
            'products.*.product_id' => ['required', 'integer', 'distinct', Rule::exists('products', 'id')],
            'products.*.note' => ['nullable', 'string', 'max:100'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'published_at.required' => 'Choose when the article should go live.',
            'published_at.after' => 'A scheduled date must be in the future.',
            'products.*.product_id.distinct' => 'Each product can only be recommended once.',
            'tags.*.distinct' => 'Each tag can only be added once.',
        ];
    }
}
