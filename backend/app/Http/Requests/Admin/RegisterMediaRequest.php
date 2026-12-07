<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

/** Registers an image the browser has just uploaded to Cloudinary with a signature from this API. */
class RegisterMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        $folder = preg_quote((string) config('services.cloudinary.folder'), '/');

        return [
            // Only assets inside ORLUNE's upload folder, so other assets in the account can't be claimed.
            'public_id' => ['required', 'string', 'max:255', "regex:/^{$folder}\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*$/"],
            'alt_text' => ['nullable', 'string', 'max:255'],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'public_id.regex' => 'Only images uploaded through the ORLUNE admin can be added.',
        ];
    }
}
