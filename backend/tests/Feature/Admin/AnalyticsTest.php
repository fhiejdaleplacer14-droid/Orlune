<?php

namespace Tests\Feature\Admin;

use App\Models\AffiliateClick;
use App\Models\Article;
use App\Models\Product;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class AnalyticsTest extends TestCase
{
    use RefreshDatabase;

    private const TZ = 'Asia/Manila';

    protected function setUp(): void
    {
        parent::setUp();

        config(['services.reporting.timezone' => self::TZ]);
        $this->travelTo(CarbonImmutable::parse('2026-12-08 12:00', self::TZ));
        $this->actingAs(User::factory()->create(), 'web');
    }

    private function views(string $day, string $type, ?int $subject, ?string $host, int $views): void
    {
        DB::table('page_view_days')->insert(['day' => $day, 'page_type' => $type, 'subject_id' => $subject, 'referrer_host' => $host, 'views' => $views]);
    }

    private function click(string $localTime, Product $product, ?Article $article = null, ?string $host = null): void
    {
        AffiliateClick::factory()->create([
            'product_id' => $product->id,
            'article_id' => $article?->id,
            'referrer_host' => $host,
            'clicked_at' => CarbonImmutable::parse($localTime, self::TZ),
        ]);
    }

    public function test_reports_count_real_rows_inside_the_range_only(): void
    {
        $shirt = Product::factory()->published()->create(['name' => 'Linen Shirt']);
        $tote = Product::factory()->published()->create(['name' => 'Leather Tote']);
        $guide = Article::factory()->published()->create(['title' => 'Capsule Guide']);

        $this->views('2026-12-07', 'product', $shirt->id, 'www.pinterest.com', 5);
        $this->views('2026-12-08', 'product', $shirt->id, 'pinterest.com', 2);
        $this->views('2026-12-08', 'product', $tote->id, null, 4);
        $this->views('2026-12-08', 'article', $guide->id, 'www.google.com', 3);
        $this->views('2026-12-08', 'home', null, null, 10);
        $this->views('2026-11-01', 'home', null, null, 99); // outside the range

        // 00:30 local on the 8th is still the 8th in Manila, though it is the 7th in UTC.
        $this->click('2026-12-08 00:30', $tote, $guide, 'pinterest.com');
        $this->click('2026-12-07 20:00', $tote);
        $this->click('2026-12-08 09:00', $shirt);
        $this->click('2026-12-06 23:59', $shirt); // outside the range

        $response = $this->getJson('/api/v1/admin/analytics?from=2026-12-07&to=2026-12-08');

        $response->assertOk()
            ->assertJsonPath('data.range', ['from' => '2026-12-07', 'to' => '2026-12-08', 'days' => 2, 'timezone' => self::TZ])
            ->assertJsonPath('data.totals', ['page_views' => 24, 'product_views' => 11, 'article_views' => 3, 'clicks' => 3])
            ->assertJsonPath('data.daily', [
                ['date' => '2026-12-07', 'views' => 5, 'clicks' => 1],
                ['date' => '2026-12-08', 'views' => 19, 'clicks' => 2],
            ])
            ->assertJsonPath('data.top_viewed_products.0', ['id' => $shirt->id, 'name' => 'Linen Shirt', 'slug' => $shirt->slug, 'views' => 7, 'clicks' => 1])
            ->assertJsonPath('data.top_clicked_products.0.name', 'Leather Tote')
            ->assertJsonPath('data.top_clicked_products.0.clicks', 2)
            ->assertJsonPath('data.articles.0', ['id' => $guide->id, 'title' => 'Capsule Guide', 'slug' => $guide->slug, 'views' => 3, 'clicks' => 1]);

        // "www.pinterest.com" and "pinterest.com" are one source; no referrer means direct.
        $sources = collect($response->json('data.sources'))->keyBy(fn ($row) => $row['host'] ?? 'direct');
        $this->assertSame(['host' => 'pinterest.com', 'views' => 7, 'clicks' => 1], $sources['pinterest.com']);
        $this->assertSame(['host' => null, 'views' => 14, 'clicks' => 2], $sources['direct']);
    }

    public function test_the_default_range_is_the_last_thirty_days_with_every_day_listed(): void
    {
        $response = $this->getJson('/api/v1/admin/analytics');

        $response->assertOk()
            ->assertJsonPath('data.range.from', '2026-11-09')
            ->assertJsonPath('data.range.to', '2026-12-08')
            ->assertJsonCount(30, 'data.daily')
            ->assertJsonPath('data.totals.page_views', 0);
    }

    public function test_ranges_must_be_valid_and_at_most_a_year(): void
    {
        $this->getJson('/api/v1/admin/analytics?from=2026-12-08&to=2026-12-01')->assertUnprocessable()->assertJsonValidationErrors('to');
        $this->getJson('/api/v1/admin/analytics?from=2024-01-01&to=2026-12-08')->assertUnprocessable()->assertJsonValidationErrors('from');
    }
}
