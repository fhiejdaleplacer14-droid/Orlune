<?php

namespace App\Http\Requests\Public;

use App\Enums\ContactTopic;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ContactMessageRequest extends FormRequest
{
    /** A person needs at least this long to fill in the form; anything faster is treated as a bot. */
    public const MINIMUM_FILL_SECONDS = 3;

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'string', 'email:rfc', 'max:254'],
            'topic' => ['required', Rule::enum(ContactTopic::class)],
            'message' => ['required', 'string', 'min:10', 'max:5000'],
            // Spam traps: "website" is hidden from people, "started_at" is when the form was shown (ms since epoch).
            'website' => ['nullable', 'string', 'max:200'],
            'started_at' => ['required', 'integer'],
        ];
    }

    public function messages(): array
    {
        return [
            'message.min' => 'Please write at least a sentence so we can help.',
            'started_at.required' => 'Please reload the page and try again.',
        ];
    }

    /** True when a spam trap caught the submission. It is then accepted silently and not stored. */
    public function looksAutomated(): bool
    {
        $elapsedSeconds = (now()->getTimestampMs() - $this->integer('started_at')) / 1000;

        return $this->filled('website') || $elapsedSeconds < self::MINIMUM_FILL_SECONDS;
    }
}
