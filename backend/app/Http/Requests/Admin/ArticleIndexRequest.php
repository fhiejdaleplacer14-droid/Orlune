<?php

namespace App\Http\Requests\Admin;

use App\Enums\ArticleStatus;
use App\Enums\ArticleType;
use Illuminate\Validation\Rule;

/** Admin article list: text search plus status, type, category and tag filters. */
class ArticleIndexRequest extends IndexRequest
{
    /** @return array<string, list<mixed>> */
    public function rules(): array
    {
        return [
            ...parent::rules(),
            'status' => ['nullable', Rule::enum(ArticleStatus::class)],
            'type' => ['nullable', Rule::enum(ArticleType::class)],
            'category_id' => ['nullable', 'integer'],
            'tag_id' => ['nullable', 'integer'],
        ];
    }
}
