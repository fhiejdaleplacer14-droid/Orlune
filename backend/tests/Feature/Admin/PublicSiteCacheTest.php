<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use App\Support\PublicSiteCache;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class PublicSiteCacheTest extends TestCase
{
    use RefreshDatabase;

    private const URL = 'http://frontend.test/api/revalidate';

    protected function setUp(): void
    {
        parent::setUp();

        config(['services.frontend.revalidate_url' => self::URL, 'services.frontend.revalidate_secret' => 'shared-secret']);
        $this->actingAs(User::factory()->create(), 'web');
    }

    public function test_an_admin_save_asks_the_site_to_refresh_once_with_the_secret(): void
    {
        Http::fake([self::URL => Http::response(['revalidated' => true])]);

        $this->postJson('/api/v1/admin/tags', ['name' => 'Workwear'])->assertCreated();

        Http::assertSentCount(1);
        Http::assertSent(fn (Request $request) => $request->url() === self::URL
            && $request->hasHeader('X-Revalidate-Secret', 'shared-secret')
            && $request['tags'] === PublicSiteCache::TAGS);
    }

    public function test_nothing_is_sent_when_the_site_address_is_not_configured(): void
    {
        config(['services.frontend.revalidate_url' => null]);
        Http::fake();

        $this->postJson('/api/v1/admin/tags', ['name' => 'Workwear'])->assertCreated();

        Http::assertNothingSent();
    }

    public function test_a_failed_refresh_never_fails_the_save(): void
    {
        Http::fake([self::URL => Http::response('down', 503)]);

        $this->postJson('/api/v1/admin/tags', ['name' => 'Workwear'])->assertCreated();

        $this->assertDatabaseHas('tags', ['slug' => 'workwear']);
    }
}
