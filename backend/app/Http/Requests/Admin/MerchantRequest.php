<?php

namespace App\Http\Requests\Admin;

use App\Enums\ActiveStatus;
use App\Http\Requests\Admin\Concerns\GeneratesSlug;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Create and full update (PUT) of an affiliate merchant (a marketplace or shop). */
class MerchantRequest extends FormRequest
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
            'slug' => $this->slugRules('merchants', $this->route('merchant')),
            'website_url' => ['required', 'string', 'max:255', 'url:https'],
            'logo_media_id' => ['nullable', 'integer', Rule::exists('media', 'id')],
            'status' => ['required', Rule::enum(ActiveStatus::class)],
        ];
    }
}
