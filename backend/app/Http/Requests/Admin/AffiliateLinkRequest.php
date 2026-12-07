<?php

namespace App\Http\Requests\Admin;

use App\Enums\ActiveStatus;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Create and full update (PUT) of one product's affiliate destination. */
class AffiliateLinkRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, list<mixed>> */
    public function rules(): array
    {
        return [
            'affiliate_program_id' => ['required', 'integer', Rule::exists('affiliate_programs', 'id')],
            'destination_url' => [
                'required',
                'string',
                'max:2048',
                'url:https',
                // user:password@host URLs can disguise the real destination.
                function (string $attribute, mixed $value, Closure $fail): void {
                    if (is_string($value) && parse_url($value, PHP_URL_USER) !== null) {
                        $fail('The destination URL must not contain a username or password.');
                    }
                },
            ],
            'tracking_label' => ['nullable', 'string', 'max:255'],
            'is_primary' => ['required', 'boolean'],
            'status' => ['required', Rule::enum(ActiveStatus::class)],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'destination_url.url' => 'The destination URL must be a valid https:// link.',
        ];
    }
}
