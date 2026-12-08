<?php

namespace App\Http\Requests\Public;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Sent by navigator.sendBeacon as a form body each time a visitor opens a public page. */
class RecordPageViewRequest extends FormRequest
{
    /** Pages that show one record; they must send its slug. */
    public const DETAIL_TYPES = ['product', 'article', 'collection', 'category', 'brand'];

    /** List and fixed pages. "page" covers About, Contact and the legal pages. */
    public const LIST_TYPES = ['home', 'explore', 'blog', 'collections', 'categories', 'brands', 'page'];

    public function rules(): array
    {
        return [
            'type' => ['required', 'string', Rule::in([...self::DETAIL_TYPES, ...self::LIST_TYPES])],
            'slug' => ['nullable', 'string', 'max:255', Rule::requiredIf(in_array($this->input('type'), self::DETAIL_TYPES, true))],
            // document.referrer, sent only for the first page of a visit; only its host is stored.
            'referrer' => ['nullable', 'string', 'max:2048'],
        ];
    }
}
