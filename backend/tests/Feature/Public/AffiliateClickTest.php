<?php

namespace Tests\Feature\Public;

use App\Models\AffiliateClick;
use App\Models\AffiliateLink;
use App\Models\Article;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/** Counting outbound affiliate clicks. The link itself goes straight to the merchant. */
class AffiliateClickTest extends TestCase
{
    use RefreshDatabase;

    private const BROWSER = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0 Safari/537.36';

    public function test_click_on_a_usable_offer_is_recorded_without_personal_data(): void
    {
        $link = AffiliateLink::factory()->primary()->create(['product_id' => Product::factory()->published()]);

        $this->withHeader('User-Agent', self::BROWSER)
            ->post('/api/v1/affiliate-clicks', [
                'offer_id' => $link->id,
                'source' => 'product',
                'referrer' => 'https://www.pinterest.com/pin/123456/?utm_source=share',
            ])
            ->assertNoContent();

        $click = AffiliateClick::sole();
        $this->assertSame($link->product_id, $click->product_id);
        $this->assertSame($link->id, $click->affiliate_link_id);
        $this->assertSame('product', $click->source);
        $this->assertSame('www.pinterest.com', $click->referrer_host);
        $this->assertNull($click->article_id);
    }

    public function test_click_from_an_article_is_linked_to_that_article_only_when_published(): void
    {
        $link = AffiliateLink::factory()->create(['product_id' => Product::factory()->published()]);
        $article = Article::factory()->published()->create();
        $draft = Article::factory()->create();

        foreach ([$article->slug, $draft->slug] as $slug) {
            $this->withHeader('User-Agent', self::BROWSER)
                ->post('/api/v1/affiliate-clicks', ['offer_id' => $link->id, 'source' => 'article', 'article' => $slug])
                ->assertNoContent();
        }

        $this->assertSame([$article->id, null], AffiliateClick::query()->orderBy('id')->pluck('article_id')->all());
    }

    /** @return array<string, array{\Closure(): AffiliateLink}> */
    public static function unusableOffers(): array
    {
        return [
            'inactive link' => [fn () => AffiliateLink::factory()->inactive()->create(['product_id' => Product::factory()->published()])],
            'unpublished product' => [fn () => AffiliateLink::factory()->create(['product_id' => Product::factory()])],
        ];
    }

    #[DataProvider('unusableOffers')]
    public function test_clicks_on_offers_visitors_cannot_see_are_not_recorded(\Closure $makeLink): void
    {
        $link = $makeLink();

        $this->withHeader('User-Agent', self::BROWSER)
            ->postJson('/api/v1/affiliate-clicks', ['offer_id' => $link->id, 'source' => 'product'])
            ->assertNotFound();

        $this->assertDatabaseCount('affiliate_clicks', 0);
    }

    public function test_crawler_clicks_are_accepted_but_not_counted(): void
    {
        $link = AffiliateLink::factory()->create(['product_id' => Product::factory()->published()]);

        $this->withHeader('User-Agent', 'Mozilla/5.0 (compatible; Pinterestbot/1.0; +http://www.pinterest.com/bot.html)')
            ->post('/api/v1/affiliate-clicks', ['offer_id' => $link->id, 'source' => 'product'])
            ->assertNoContent();

        $this->assertDatabaseCount('affiliate_clicks', 0);
    }

    public function test_click_needs_a_known_source(): void
    {
        $link = AffiliateLink::factory()->create(['product_id' => Product::factory()->published()]);

        $this->withHeader('User-Agent', self::BROWSER)
            ->postJson('/api/v1/affiliate-clicks', ['offer_id' => $link->id, 'source' => 'admin'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['source']);
    }

    public function test_beacon_from_the_website_needs_no_csrf_token_and_sets_no_cookies(): void
    {
        $link = AffiliateLink::factory()->create(['product_id' => Product::factory()->published()]);

        // Requests from the frontend origin would normally get Sanctum's session and CSRF handling.
        $this->withHeaders(['User-Agent' => self::BROWSER, 'Origin' => 'http://localhost:3000', 'Referer' => 'http://localhost:3000/products/x'])
            ->post('/api/v1/affiliate-clicks', ['offer_id' => $link->id, 'source' => 'product'])
            ->assertNoContent()
            ->assertCookieMissing(config('session.cookie'))
            ->assertCookieMissing('XSRF-TOKEN');

        $this->assertDatabaseCount('affiliate_clicks', 1);
    }
}
