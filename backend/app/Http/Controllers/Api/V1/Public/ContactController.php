<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\Public\ContactMessageRequest;
use App\Models\ContactMessage;
use Illuminate\Http\Response;

class ContactController extends Controller
{
    /** Stores a contact form message. Spam-trapped submissions get the same reply but are not stored. */
    public function __invoke(ContactMessageRequest $request): Response
    {
        if (! $request->looksAutomated()) {
            ContactMessage::create($request->safe()->only(['name', 'email', 'topic', 'message']));
        }

        return response()->noContent();
    }
}
