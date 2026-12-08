<?php

namespace App\Http\Requests\Public;

use App\Enums\ArticleType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ArticleIndexRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'q' => ['nullable', 'string', 'max:100'],
            'type' => ['nullable', Rule::enum(ArticleType::class)],
            'category' => ['nullable', 'string', 'max:255', 'regex:/^[a-z0-9-]+$/'],
            'tag' => ['nullable', 'string', 'max:255', 'regex:/^[a-z0-9-]+$/'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:48'],
            'page' => ['nullable', 'integer', 'min:1', 'max:1000'],
        ];
    }
}
