<?php

namespace Tests\Feature\Public;

use App\Enums\ContactTopic;
use App\Models\ContactMessage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** The public contact form: validation and spam protection. */
class ContactMessageTest extends TestCase
{
    use RefreshDatabase;

    /** @return array<string, mixed> */
    private function form(array $overrides = []): array
    {
        return [
            'name' => 'Maria Santos',
            'email' => 'maria@example.com',
            'topic' => 'product_suggestion',
            'message' => 'Could you review a linen bedding set next?',
            'website' => '',
            'started_at' => now()->subSeconds(20)->getTimestampMs(),
            ...$overrides,
        ];
    }

    public function test_message_is_stored_without_the_spam_trap_fields(): void
    {
        $this->postJson('/api/v1/contact', $this->form())->assertNoContent();

        $message = ContactMessage::sole();
        $this->assertSame('Maria Santos', $message->name);
        $this->assertSame('maria@example.com', $message->email);
        $this->assertSame(ContactTopic::ProductSuggestion, $message->topic);
        $this->assertNull($message->read_at);
    }

    public function test_filled_honeypot_is_accepted_silently_and_not_stored(): void
    {
        $this->postJson('/api/v1/contact', $this->form(['website' => 'https://spam.example']))->assertNoContent();

        $this->assertDatabaseCount('contact_messages', 0);
    }

    public function test_form_submitted_faster_than_a_person_can_type_is_not_stored(): void
    {
        $this->postJson('/api/v1/contact', $this->form(['started_at' => now()->subSecond()->getTimestampMs()]))->assertNoContent();

        $this->assertDatabaseCount('contact_messages', 0);
    }

    public function test_invalid_fields_are_rejected(): void
    {
        $this->postJson('/api/v1/contact', $this->form([
            'name' => '',
            'email' => 'not-an-email',
            'topic' => 'complaint',
            'message' => 'Hi',
        ]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['name', 'email', 'topic', 'message' => 'Please write at least a sentence so we can help.']);

        $this->assertDatabaseCount('contact_messages', 0);
    }

    public function test_sender_is_limited_to_five_messages_an_hour(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/v1/contact', $this->form())->assertNoContent();
        }

        $this->postJson('/api/v1/contact', $this->form())->assertTooManyRequests();
        $this->assertDatabaseCount('contact_messages', 5);
    }

    public function test_form_on_the_website_needs_no_csrf_token_and_sets_no_cookies(): void
    {
        $this->withHeaders(['Origin' => 'http://localhost:3000', 'Referer' => 'http://localhost:3000/contact'])
            ->postJson('/api/v1/contact', $this->form())
            ->assertNoContent()
            ->assertCookieMissing(config('session.cookie'))
            ->assertCookieMissing('XSRF-TOKEN');

        $this->assertDatabaseCount('contact_messages', 1);
    }
}
