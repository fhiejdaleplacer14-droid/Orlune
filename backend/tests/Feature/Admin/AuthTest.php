<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Admin SPA session login (Sanctum cookie auth). */
class AuthTest extends TestCase
{
    use RefreshDatabase;

    private const FRONTEND = 'http://localhost:3000';

    public function test_admin_can_sign_in_from_the_frontend(): void
    {
        $user = User::factory()->admin()->create(['password' => 'correct-horse-battery']);

        $response = $this->fromFrontend()->postJson('/api/v1/admin/login', [
            'email' => $user->email,
            'password' => 'correct-horse-battery',
        ]);

        $response->assertOk()
            ->assertJsonPath('data.email', $user->email)
            ->assertJsonPath('data.role', 'admin')
            ->assertJsonMissingPath('data.password');
        $this->assertAuthenticatedAs($user, 'web');
    }

    public function test_wrong_password_is_rejected_without_signing_in(): void
    {
        $user = User::factory()->create(['password' => 'correct-horse-battery']);

        $response = $this->fromFrontend()->postJson('/api/v1/admin/login', [
            'email' => $user->email,
            'password' => 'wrong-password',
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['email' => 'These credentials do not match our records.']);
        $this->assertGuest('web');
    }

    public function test_login_requires_email_and_password(): void
    {
        $response = $this->fromFrontend()->postJson('/api/v1/admin/login', []);

        $response->assertUnprocessable()->assertJsonValidationErrors(['email', 'password']);
    }

    public function test_login_is_throttled_after_five_attempts(): void
    {
        $user = User::factory()->create();
        $payload = ['email' => $user->email, 'password' => 'wrong-password'];

        foreach (range(1, 5) as $attempt) {
            $this->fromFrontend()->postJson('/api/v1/admin/login', $payload)->assertUnprocessable();
        }

        $this->fromFrontend()->postJson('/api/v1/admin/login', $payload)->assertTooManyRequests();
    }

    public function test_login_from_outside_the_admin_frontend_is_refused(): void
    {
        $user = User::factory()->create(['password' => 'correct-horse-battery']);

        $response = $this->postJson('/api/v1/admin/login', [
            'email' => $user->email,
            'password' => 'correct-horse-battery',
        ]);

        $response->assertForbidden()->assertJsonPath('message', 'Sign in from the ORLUNE admin app.');
        $this->assertGuest('web');
    }

    public function test_current_user_requires_authentication(): void
    {
        $this->getJson('/api/v1/admin/me')->assertUnauthorized();
    }

    public function test_bearer_tokens_are_not_accepted(): void
    {
        $this->withToken('1|anything')->getJson('/api/v1/admin/me')->assertUnauthorized();
    }

    public function test_signed_in_user_can_read_their_profile(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user, 'web')->getJson('/api/v1/admin/me');

        $response->assertOk()
            ->assertJsonPath('data.id', $user->id)
            ->assertJsonPath('data.role', 'editor');
    }

    public function test_logout_ends_the_session(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user, 'web')->fromFrontend()->postJson('/api/v1/admin/logout');

        $response->assertNoContent();
        $this->assertGuest('web');
    }

    /** Sanctum treats requests from SANCTUM_STATEFUL_DOMAINS as the SPA and gives them a session. */
    private function fromFrontend(): static
    {
        return $this->withHeader('Referer', self::FRONTEND.'/admin/login');
    }
}
