<?php

namespace Tests\Feature\Public;

use Database\Seeders\SiteSettingsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SettingsApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_only_public_settings_are_returned(): void
    {
        $this->seed(SiteSettingsSeeder::class);

        $response = $this->getJson('/api/v1/settings')
            ->assertOk()
            ->assertJsonPath('data.site_name', 'ORLUNE')
            ->assertJsonPath('data.amazon_associates_disclosure', 'As an Amazon Associate I earn from qualifying purchases.')
            ->assertJsonMissingPath('data.default_seo');

        // Empty social links are an object, so the frontend can always read it as a map.
        $this->assertStringContainsString('"social_links":{}', $response->getContent());
    }

    public function test_missing_settings_are_null_rather_than_absent(): void
    {
        $this->getJson('/api/v1/settings')
            ->assertOk()
            ->assertJsonPath('data.tagline', null)
            ->assertJsonPath('data.affiliate_disclosure', null);
    }
}
