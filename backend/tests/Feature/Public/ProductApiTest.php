<?php

namespace Tests\Feature\Public;

use App\Models\AffiliateClick;
use App\Models\AffiliateLink;
use App\Models\AffiliateProgram;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_index_lists_only_published_products(): void
    {
        $visible = Product::factory()->published()->create();
        Product::factory()->create();
        Product::factory()->archived()->create();
        Product::factory()->publishedInFuture()->create();

        $this->getJson('/api/v1/products')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', $visible->slug)
            ->assertJsonStructure(['data', 'links', 'meta' => ['current_page', 'total', 'per_page']]);
    }

    public function test_unpublished_product_pages_return_a_generic_404(): void
    {
        $draft = Product::factory()->create();

        $this->getJson("/api/v1/products/{$draft->slug}")
            ->assertNotFound()
            ->assertExactJson(['message' => 'Not found.']);
    }

    public function test_index_filters_by_category_brand_and_search(): void
    {
        $kitchen = Category::factory()->create(['slug' => 'kitchen']);
        $brand = Brand::factory()->create(['slug' => 'maison-verre']);
        $match = Product::factory()->published()->create(['category_id' => $kitchen->id, 'brand_id' => $brand->id, 'name' => 'Glass Carafe']);
        Product::factory()->published()->create(['category_id' => $kitchen->id, 'name' => 'Oak Board']);
        Product::factory()->published()->create(['brand_id' => $brand->id, 'name' => 'Glass Lamp']);

        $this->getJson('/api/v1/products?category=kitchen&brand=maison-verre&q=glass')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', $match->slug);
    }

    public function test_popular_sort_orders_by_recent_outbound_clicks(): void
    {
        [$quiet, $busy] = Product::factory()->count(2)->published()->create();
        AffiliateClick::factory()->count(5)->create(['product_id' => $busy->id]);
        AffiliateClick::factory()->count(9)->create(['product_id' => $quiet->id, 'clicked_at' => now()->subDays(60)]);

        $this->getJson('/api/v1/products?sort=popular')
            ->assertOk()
            ->assertJsonPath('data.0.slug', $busy->slug);
    }

    public function test_top_rated_sort_puts_the_best_scores_first_and_unrated_last(): void
    {
        $unrated = Product::factory()->published()->create(['rating' => null]);
        $good = Product::factory()->published()->create(['rating' => 7]);
        $best = Product::factory()->published()->create(['rating' => 10]);

        $this->getJson('/api/v1/products?sort=top_rated')
            ->assertOk()
            ->assertJsonPath('data.0.slug', $best->slug)
            ->assertJsonPath('data.1.slug', $good->slug)
            ->assertJsonPath('data.2.slug', $unrated->slug);
    }

    public function test_invalid_query_parameters_are_rejected(): void
    {
        $this->getJson('/api/v1/products?per_page=500&sort=price&category=DROP%20TABLE')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['per_page', 'sort', 'category']);
    }

    public function test_detail_returns_full_product_with_transparent_offer_links_but_no_internal_fields(): void
    {
        $product = Product::factory()->published()->create();
        ProductImage::factory()->create(['product_id' => $product->id]);
        $link = AffiliateLink::factory()->primary()->create(['product_id' => $product->id]);

        $response = $this->getJson("/api/v1/products/{$product->slug}")
            ->assertOk()
            ->assertJsonStructure(['data' => [
                'name', 'slug', 'description', 'editorial_review', 'specifications', 'pros', 'cons',
                'images' => [['public_id', 'url', 'alt']], 'offers' => [['id', 'merchant', 'url', 'is_primary', 'disclosure']], 'seo',
            ], 'related' => ['products', 'articles']])
            ->assertJsonPath('data.offers.0.url', $link->destination_url);

        $json = $response->getContent();
        $this->assertStringNotContainsString('search_vector', $json);
        $this->assertStringNotContainsString('tracking_configuration', $json);
        $this->assertStringNotContainsString('"status"', $json);
    }

    public function test_detail_offers_exclude_inactive_links_and_inactive_programs(): void
    {
        $product = Product::factory()->published()->create();
        $active = AffiliateLink::factory()->primary()->create(['product_id' => $product->id]);
        AffiliateLink::factory()->inactive()->create(['product_id' => $product->id]);
        AffiliateLink::factory()->create([
            'product_id' => $product->id,
            'affiliate_program_id' => AffiliateProgram::factory()->inactive(),
        ]);

        $this->getJson("/api/v1/products/{$product->slug}")
            ->assertJsonCount(1, 'data.offers')
            ->assertJsonPath('data.offers.0.id', $active->id);
    }

    public function test_cards_carry_the_primary_usable_offer_so_lists_can_show_a_buy_button(): void
    {
        $withOffers = Product::factory()->published()->create(['published_at' => now()->subDay()]);
        AffiliateLink::factory()->create(['product_id' => $withOffers->id]);
        $primary = AffiliateLink::factory()->primary()->create(['product_id' => $withOffers->id]);

        $onlyInactive = Product::factory()->published()->create(['published_at' => now()->subDays(2)]);
        AffiliateLink::factory()->primary()->inactive()->create(['product_id' => $onlyInactive->id]);

        $this->getJson('/api/v1/products?sort=newest')
            ->assertOk()
            ->assertJsonPath('data.0.offer.id', $primary->id)
            ->assertJsonPath('data.0.offer.url', $primary->destination_url)
            ->assertJsonPath('data.0.offer.merchant', $primary->affiliateProgram->merchant->name)
            ->assertJsonPath('data.1.offer', null);
    }

    public function test_related_products_never_include_unpublished_products(): void
    {
        $product = Product::factory()->published()->create();
        $sibling = Product::factory()->published()->create(['category_id' => $product->category_id]);
        Product::factory()->create(['category_id' => $product->category_id]); // draft sibling

        $this->getJson("/api/v1/products/{$product->slug}")
            ->assertJsonCount(1, 'related.products')
            ->assertJsonPath('related.products.0.slug', $sibling->slug);
    }
}
