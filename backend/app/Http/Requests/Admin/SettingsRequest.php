<?php

namespace App\Http\Requests\Admin;

use App\Http\Controllers\Api\V1\Admin\SettingsController;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Website settings (brief §5.10). Every key is sent each time; empty values clear a setting. */
class SettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, list<mixed>> */
    public function rules(): array
    {
        return [
            'site_name' => ['required', 'string', 'max:60'],
            'tagline' => ['nullable', 'string', 'max:120'],
            'contact_email' => ['nullable', 'string', 'email:rfc', 'max:254'],
            'social_links' => ['array:'.implode(',', SettingsController::SOCIAL_NETWORKS)],
            'social_links.*' => ['nullable', 'string', 'url:https', 'max:2048'],
            'default_seo' => ['required', 'array:title,description'],
            'default_seo.title' => ['required', 'string', 'max:70'],
            'default_seo.description' => ['required', 'string', 'max:160'],
            'affiliate_disclosure' => ['required', 'string', 'max:500'],
            'amazon_associates_disclosure' => ['nullable', 'string', 'max:500'],
            'home_featured_article_id' => ['nullable', 'integer', Rule::exists('articles', 'id')],
            'home_featured_collection_ids' => ['array', 'max:4'],
            'home_featured_collection_ids.*' => ['integer', 'distinct', Rule::exists('collections', 'id')],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'social_links.*.url' => 'Use a full https:// address.',
            'home_featured_collection_ids.max' => 'Choose up to 4 collections.',
        ];
    }
}
