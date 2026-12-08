<?php

namespace App\Http\Requests\Public;

use Illuminate\Foundation\Http\FormRequest;

/** Sent by navigator.sendBeacon as a form body when a visitor follows an affiliate link. */
class RecordAffiliateClickRequest extends FormRequest
{
    /** Where on ORLUNE the click happened. */
    public const SOURCES = ['product', 'article', 'collection', 'home', 'explore', 'category', 'brand'];

    public function rules(): array
    {
        return [
            'offer_id' => ['required', 'integer', 'min:1'],
            'source' => ['required', 'string', 'in:'.implode(',', self::SOURCES)],
            'article' => ['nullable', 'string', 'max:200'],
            // document.referrer of the visitor's entry page; only its host is stored.
            'referrer' => ['nullable', 'string', 'max:2048'],
        ];
    }
}
