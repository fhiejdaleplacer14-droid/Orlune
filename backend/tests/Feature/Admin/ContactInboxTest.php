<?php

namespace Tests\Feature\Admin;

use App\Models\ContactMessage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ContactInboxTest extends TestCase
{
    use RefreshDatabase;

    public function test_editors_cannot_read_messages(): void
    {
        $this->actingAs(User::factory()->create(), 'web');

        $this->getJson('/api/v1/admin/contact-messages')->assertForbidden();
    }

    public function test_inbox_lists_newest_first_with_the_unread_count(): void
    {
        $this->actingAs(User::factory()->admin()->create(), 'web');
        ContactMessage::factory()->create(['created_at' => now()->subDay(), 'read_at' => now()]);
        $newest = ContactMessage::factory()->create();

        $this->getJson('/api/v1/admin/contact-messages')->assertOk()
            ->assertJsonPath('data.0.id', $newest->id)
            ->assertJsonPath('unread_count', 1);

        $this->getJson('/api/v1/admin/contact-messages?unread=1')->assertOk()->assertJsonCount(1, 'data');
    }

    public function test_opening_a_message_marks_it_read_and_it_can_be_marked_unread(): void
    {
        $this->actingAs(User::factory()->admin()->create(), 'web');
        $message = ContactMessage::factory()->create();

        $this->getJson("/api/v1/admin/contact-messages/{$message->id}")->assertOk();
        $this->assertNotNull($message->fresh()->read_at);

        $this->patchJson("/api/v1/admin/contact-messages/{$message->id}", ['read' => false])->assertOk()->assertJsonPath('data.read_at', null);
    }

    public function test_messages_can_be_deleted(): void
    {
        $this->actingAs(User::factory()->admin()->create(), 'web');
        $message = ContactMessage::factory()->create();

        $this->deleteJson("/api/v1/admin/contact-messages/{$message->id}")->assertNoContent();

        $this->assertModelMissing($message);
    }
}
