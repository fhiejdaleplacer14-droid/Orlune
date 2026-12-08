<?php

namespace Tests\Feature\Admin;

use App\Models\Article;
use App\Models\Collection;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SettingsManagementTest extends TestCase
{
    use RefreshDatabase;

    /** @return array<string, mixed> */
    private function payload(array $overrides = []): array
    {
        return [
            'site_name' => 'ORLUNE',
            'tagline' => 'Outfit ideas worth keeping.',
            'contact_email' => 'hello@orlune.test',
            'social_links' => ['pinterest' => 'https://www.pinterest.com/orlune', 'instagram' => null],
            'default_seo' => ['title' => 'ORLUNE', 'description' => 'Outfit ideas and honest reviews.'],
            'affiliate_disclosure' => 'We may earn a commission.',
            'amazon_associates_disclosure' => 'As an Amazon Associate I earn from qualifying purchases.',
            'home_featured_article_id' => null,
            'home_featured_collection_ids' => [],
            ...$overrides,
        ];
    }

    public function test_editors_cannot_reach_settings(): void
    {
        $this->actingAs(User::factory()->create(), 'web');

        $this->getJson('/api/v1/admin/settings')->assertForbidden();
    }

    public function test_admins_save_settings_and_the_public_site_reads_them(): void
    {
        $this->actingAs(User::factory()->admin()->create(), 'web');

        $this->putJson('/api/v1/admin/settings', $this->payload())
            ->assertOk()
            ->assertJsonPath('data.tagline', 'Outfit ideas worth keeping.')
            // Empty social links are dropped.
            ->assertJsonPath('data.social_links', ['pinterest' => 'https://www.pinterest.com/orlune']);

        $this->getJson('/api/v1/settings')->assertOk()
            ->assertJsonPath('data.contact_email', 'hello@orlune.test')
            ->assertJsonPath('data.default_seo.description', 'Outfit ideas and honest reviews.')
            ->assertJsonMissingPath('data.home_featured_article_id');

        $this->assertDatabaseHas('admin_activities', ['subject_type' => 'site_settings', 'action' => 'updated']);
    }

    public function test_social_links_must_be_https_addresses(): void
    {
        $this->actingAs(User::factory()->admin()->create(), 'web');

        $this->putJson('/api/v1/admin/settings', $this->payload(['social_links' => ['pinterest' => 'http://pinterest.com/x', 'myspace' => 'https://x.test']]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['social_links.pinterest', 'social_links']);
    }

    public function test_the_homepage_leads_with_the_chosen_article_and_collections(): void
    {
        $this->actingAs(User::factory()->admin()->create(), 'web');
        $older = Article::factory()->published()->create(['published_at' => now()->subYear()]);
        Article::factory()->published()->count(4)->create();
        [$first, $second] = Collection::factory()->published()->count(2)->create();

        $this->putJson('/api/v1/admin/settings', $this->payload([
            'home_featured_article_id' => $older->id,
            'home_featured_collection_ids' => [$second->id, $first->id],
        ]))->assertOk();

        $this->getJson('/api/v1/home')->assertOk()
            ->assertJsonCount(4, 'data.latest_articles')
            ->assertJsonPath('data.latest_articles.0.slug', $older->slug)
            ->assertJsonPath('data.collections.0.slug', $second->slug)
            ->assertJsonPath('data.collections.1.slug', $first->slug);
    }

    public function test_an_unpublished_featured_article_falls_back_to_the_newest(): void
    {
        $this->actingAs(User::factory()->admin()->create(), 'web');
        $draft = Article::factory()->create();
        $newest = Article::factory()->published()->create(['published_at' => now()->subMinute()]);

        $this->putJson('/api/v1/admin/settings', $this->payload(['home_featured_article_id' => $draft->id]))->assertOk();

        $this->getJson('/api/v1/home')->assertOk()->assertJsonPath('data.latest_articles.0.slug', $newest->slug);
    }
}
