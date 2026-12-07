<?php

namespace App\Http\Requests\Admin;

use App\Enums\ActiveStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Create and full update (PUT) of an affiliate program.
 * `tracking_configuration` holds public tracking identifiers only (e.g. an Amazon store tag),
 * as flat name => value pairs. API keys and secrets belong in environment variables, never here.
 */
class AffiliateProgramRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, list<mixed>> */
    public function rules(): array
    {
        return [
            'merchant_id' => ['required', 'integer', Rule::exists('merchants', 'id')],
            'program_name' => ['required', 'string', 'max:255'],
            'region' => ['nullable', 'string', 'max:10'],
            'tracking_configuration' => ['array', 'max:10'],
            'tracking_configuration.*' => ['nullable', 'string', 'max:255'],
            'disclosure_text' => ['nullable', 'string', 'max:1000'],
            'status' => ['required', Rule::enum(ActiveStatus::class)],
        ];
    }

    /** Lists are not allowed: names must be keys, so the stored JSON stays a flat object. */
    public function after(): array
    {
        return [
            function ($validator): void {
                $configuration = $this->input('tracking_configuration');

                if (is_array($configuration) && $configuration !== [] && array_is_list($configuration)) {
                    $validator->errors()->add('tracking_configuration', 'Tracking configuration must be name and value pairs.');
                }
            },
        ];
    }
}
