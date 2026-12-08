<?php

namespace Tests\Feature\Public;

use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

class PageViewTest extends TestCase
{
    use RefreshDatabase;

    private const BROWSER = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)';

    private function recordView(array $data, string $agent = self::BROWSER): TestResponse
    {
        return $this->withHeaders(['User-Agent' => $agent, 'Origin' => 'http://localhost:3000'])
            ->post('/api/v1/page-views', $data);
    }

    public function test_views_add_up_into_one_daily_row_per_page_and_source_without_personal_data(): void
    {
        $this->travelTo(now('Asia/Manila')->setTime(10, 0));
        $product = Product::factory()->published()->create();

        $this->recordView(['type' => 'product', 'slug' => $product->slug, 'referrer' => 'https://www.pinterest.com/pin/123/?utm=x'])->assertNoContent();
        $this->recordView(['type' => 'product', 'slug' => $product->slug, 'referrer' => 'https://www.pinterest.com/other'])->assertNoContent();
        $this->recordView(['type' => 'product', 'slug' => $product->slug])->assertNoContent();

        $rows = DB::table('page_view_days')->orderBy('id')->get();
        $this->assertCount(2, $rows);
        $this->assertSame(['day', 'page_type', 'subject_id', 'referrer_host', 'views'], array_values(array_diff(array_keys((array) $rows[0]), ['id'])));
        $this->assertSame([$product->id, 'www.pinterest.com', 2], [(int) $rows[0]->subject_id, $rows[0]->referrer_host, (int) $rows[0]->views]);
        $this->assertSame([null, 1], [$rows[1]->referrer_host, (int) $rows[1]->views]);
        $this->assertSame(now('Asia/Manila')->toDateString(), $rows[0]->day);
    }

    public function test_list_pages_are_counted_without_a_slug(): void
    {
        $this->recordView(['type' => 'home'])->assertNoContent();
        $this->recordView(['type' => 'home'])->assertNoContent();

        $this->assertSame(2, (int) DB::table('page_view_days')->where('page_type', 'home')->value('views'));
    }

    public function test_bots_drafts_and_unknown_pages_are_not_counted(): void
    {
        $draft = Product::factory()->create();

        $this->recordView(['type' => 'home'], 'Mozilla/5.0 (compatible; Googlebot/2.1)')->assertNoContent();
        $this->recordView(['type' => 'product', 'slug' => $draft->slug])->assertNoContent();
        $this->recordView(['type' => 'product', 'slug' => 'no-such-thing'])->assertNoContent();

        $this->assertDatabaseCount('page_view_days', 0);
    }

    public function test_detail_pages_need_a_slug_and_types_are_checked(): void
    {
        $this->withHeaders(['Accept' => 'application/json'])->recordView(['type' => 'product'])->assertUnprocessable();
        $this->withHeaders(['Accept' => 'application/json'])->recordView(['type' => 'admin'])->assertUnprocessable();
    }

    public function test_counting_a_view_sets_no_cookies(): void
    {
        $this->recordView(['type' => 'home'])
            ->assertNoContent()
            ->assertCookieMissing('XSRF-TOKEN')
            ->assertCookieMissing(config('session.cookie'));
    }
}
