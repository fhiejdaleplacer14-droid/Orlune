<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\IndexRequest;
use App\Http\Resources\Admin\ContactMessageResource;
use App\Models\ContactMessage;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

/** Messages sent through the public contact form. Admin only. Kept until deleted by hand. */
class ContactMessageController extends Controller
{
    public function index(IndexRequest $request): AnonymousResourceCollection
    {
        $messages = ContactMessage::query()
            ->when($request->boolean('unread'), fn ($query) => $query->whereNull('read_at'))
            ->when($request->searchPattern(), fn ($query, string $pattern) => $query->where(
                fn ($match) => $match->whereLike('name', $pattern)->orWhereLike('email', $pattern)->orWhereLike('message', $pattern)
            ))
            ->latest()
            ->paginate($request->perPage())
            ->withQueryString();

        return ContactMessageResource::collection($messages)->additional([
            'unread_count' => ContactMessage::query()->whereNull('read_at')->count(),
        ]);
    }

    /** Opening a message marks it read. */
    public function show(ContactMessage $contactMessage): ContactMessageResource
    {
        if ($contactMessage->read_at === null) {
            $contactMessage->forceFill(['read_at' => now()])->save();
        }

        return ContactMessageResource::make($contactMessage);
    }

    /** Mark read or unread. */
    public function update(Request $request, ContactMessage $contactMessage): ContactMessageResource
    {
        $read = $request->validate(['read' => ['required', 'boolean']])['read'];
        $contactMessage->forceFill(['read_at' => $read ? ($contactMessage->read_at ?? now()) : null])->save();

        return ContactMessageResource::make($contactMessage);
    }

    public function destroy(ContactMessage $contactMessage): Response
    {
        $contactMessage->delete();

        return response()->noContent();
    }
}
