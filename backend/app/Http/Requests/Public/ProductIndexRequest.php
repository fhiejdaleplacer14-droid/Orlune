<?php

namespace App\Http\Requests\Public;

use Illuminate\Foundation\Http\FormRequest;

class ProductIndexRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'q' => ['nullable', 'string', 'max:100'],
            'category' => ['nullable', 'string', 'max:255', 'regex:/^[a-z0-9-]+$/'],
            'brand' => ['nullable', 'string', 'max:255', 'regex:/^[a-z0-9-]+$/'],
            'sort' => ['nullable', 'in:newest,popular,top_rated'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:48'],
            'page' => ['nullable', 'integer', 'min:1', 'max:1000'],
        ];
    }
}
