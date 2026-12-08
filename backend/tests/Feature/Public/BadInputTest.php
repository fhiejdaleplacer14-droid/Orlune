<?php

namespace Tests\Feature\Public;

use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/** Odd or hostile input to the public API gets a clean 404 or 422, never a server error. */
class BadInputTest extends TestCase
{
    use RefreshDatabase;

    /** @return array<string, array{string, int}> */
    public static function reads(): array
    {
        $long = str_repeat('a', 5000);

        return [
            'page zero' => ['/api/v1/products?page=0', 422],
            'negative page' => ['/api/v1/products?page=-3', 422],
            'page as text' => ['/api/v1/products?page=abc', 422],
            'huge page' => ['/api/v1/products?page=999999999999999999', 422],
            'last allowed page' => ['/api/v1/products?page=1000', 200],
            'page past the cap' => ['/api/v1/products?page=1001', 422],
            'too many per page' => ['/api/v1/articles?per_page=1000', 422],
            'unknown sort' => ['/api/v1/products?sort=price', 422],
            'unknown article type' => ['/api/v1/articles?type=gossip', 422],
            'search as a list' => ['/api/v1/products?q[]=shirt', 422],
            'search too long' => ['/api/v1/products?q='.$long, 422],
            'search with a null byte' => ['/api/v1/products?q=shi%00rt', 200],
            'search with wildcards' => ['/api/v1/articles?q=%25_%25', 200],
            'search with bad UTF-8' => ['/api/v1/products?q=%C3%28', 400],
            'filter with bad UTF-8' => ['/api/v1/articles?tag=%FF', 400],
            'category with markup' => ['/api/v1/products?category=%3Cscript%3E', 422],
            'collections huge page' => ['/api/v1/collections?page=999999999999999999', 422],
            'slug with a null byte' => ['/api/v1/products/shirt%00', 404],
            'slug with bad UTF-8' => ['/api/v1/articles/%C3%28', 400],
            'slug very long' => ['/api/v1/brands/'.$long, 404],
            'slug with dots' => ['/api/v1/categories/..%2F..%2Fetc', 404],
        ];
    }

    #[DataProvider('reads')]
    public function test_bad_reads_get_a_clean_answer(string $uri, int $status): void
    {
        $this->getJson($uri)->assertStatus($status);
    }

    /** @return array<string, array{string, array<string, mixed>}> */
    public static function writes(): array
    {
        return [
            'click without an offer' => ['/api/v1/affiliate-clicks', ['source' => 'product']],
            'click with a huge offer id' => ['/api/v1/affiliate-clicks', ['offer_id' => '99999999999999999999', 'source' => 'product']],
            'click with an unknown source' => ['/api/v1/affiliate-clicks', ['offer_id' => 1, 'source' => 'email']],
            'page view of an unknown type' => ['/api/v1/page-views', ['type' => 'admin']],
            'page view with a list as slug' => ['/api/v1/page-views', ['type' => 'product', 'slug' => ['a', 'b']]],
            'contact with no fields' => ['/api/v1/contact', []],
            'contact with a bad email' => ['/api/v1/contact', ['name' => 'A', 'email' => 'not-an-email', 'topic' => 'question', 'message' => 'Hello there, a question.']],
        ];
    }

    /** @param  array<string, mixed>  $body */
    #[DataProvider('writes')]
    public function test_bad_writes_are_rejected(string $uri, array $body): void
    {
        $this->postJson($uri, $body)->assertUnprocessable();
    }

    public function test_a_click_on_an_offer_that_does_not_exist_is_not_found(): void
    {
        $this->postJson('/api/v1/affiliate-clicks', ['offer_id' => 987654, 'source' => 'product'])->assertNotFound();
        $this->assertDatabaseCount('affiliate_clicks', 0);
    }

    public function test_page_views_of_unknown_slugs_are_accepted_but_not_counted(): void
    {
        Product::factory()->published()->create(['slug' => 'real-shirt']);

        $this->postJson('/api/v1/page-views', ['type' => 'product', 'slug' => "nope\0"])->assertSuccessful();
        $this->assertDatabaseCount('page_view_days', 0);
    }
}
