<?php

namespace Tests\Feature\Public;

use App\Models\Article;
use App\Models\Category;
use App\Models\Collection;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** Articles, collections, categories, brands and home: unpublished content must never leak. */
class ContentApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_articles_index_lists_only_published_and_due_scheduled_articles(): void
    {
        $published = Article::factory()->published()->create();
        $due = Article::factory()->scheduled(now()->subHour())->create();
        Article::factory()->create();
        Article::factory()->scheduled()->create();
        Article::factory()->archived()->create();

        $slugs = collect($this->getJson('/api/v1/articles')->assertOk()->json('data'))->pluck('slug');

        $this->assertEqualsCanonicalizing([$published->slug, $due->slug], $slugs->all());
    }

    public function test_article_detail_only_embeds_published_products(): void
    {
        $article = Article::factory()->published()->create();
        $live = Product::factory()->published()->create();
        $draft = Product::factory()->create();
        $article->products()->attach([$live->id => ['display_order' => 0, 'note' => 'Best overall'], $draft->id => ['display_order' => 1, 'note' => null]]);

        $this->getJson("/api/v1/articles/{$article->slug}")
            ->assertOk()
            ->assertJsonCount(1, 'data.products')
            ->assertJsonPath('data.products.0.slug', $live->slug)
            ->assertJsonPath('data.products.0.note', 'Best overall')
            ->assertJsonPath('data.has_affiliate_links', true);
    }

    public function test_draft_article_returns_404(): void
    {
        $this->getJson('/api/v1/articles/'.Article::factory()->create()->slug)->assertNotFound();
    }

    public function test_articles_filter_by_type_and_reject_unknown_types(): void
    {
        $guide = Article::factory()->published()->create(['type' => 'buying_guide']);
        Article::factory()->published()->create(['type' => 'lifestyle']);

        $this->getJson('/api/v1/articles?type=buying_guide')->assertJsonCount(1, 'data')->assertJsonPath('data.0.slug', $guide->slug);
        $this->getJson('/api/v1/articles?type=gossip')->assertUnprocessable();
    }

    public function test_collections_hide_drafts_and_unpublished_products(): void
    {
        $collection = Collection::factory()->published()->create();
        $draftCollection = Collection::factory()->create();
        $live = Product::factory()->published()->create();
        $draft = Product::factory()->create();
        $collection->products()->attach([$live->id => ['display_order' => 0], $draft->id => ['display_order' => 1]]);

        $this->getJson('/api/v1/collections')->assertJsonCount(1, 'data')->assertJsonPath('data.0.products_count', 1);
        $this->getJson("/api/v1/collections/{$collection->slug}")->assertJsonCount(1, 'data.products');
        $this->getJson("/api/v1/collections/{$draftCollection->slug}")->assertNotFound();
    }

    public function test_categories_hide_hidden_categories_and_count_only_published_products(): void
    {
        $active = Category::factory()->create();
        $hidden = Category::factory()->hidden()->create();
        Product::factory()->published()->create(['category_id' => $active->id]);
        Product::factory()->create(['category_id' => $active->id]);

        $this->getJson('/api/v1/categories')->assertJsonCount(1, 'data')->assertJsonPath('data.0.products_count', 1);
        $this->getJson("/api/v1/categories/{$hidden->slug}")->assertNotFound();
    }

    public function test_brands_list_only_brands_with_published_products(): void
    {
        $live = Product::factory()->published()->create();
        Product::factory()->create(); // its brand has only a draft

        $this->getJson('/api/v1/brands')->assertJsonCount(1, 'data')->assertJsonPath('data.0.slug', $live->brand->slug);
    }

    public function test_brand_page_counts_published_products_and_hides_brands_with_only_drafts(): void
    {
        $live = Product::factory()->published()->create();
        Product::factory()->create(['brand_id' => $live->brand_id]);
        $draftOnly = Product::factory()->create();

        $this->getJson("/api/v1/brands/{$live->brand->slug}")
            ->assertOk()
            ->assertJsonPath('data.name', $live->brand->name)
            ->assertJsonPath('data.products_count', 1);

        $this->getJson("/api/v1/brands/{$draftOnly->brand->slug}")->assertNotFound();
    }

    public function test_home_contains_only_published_content(): void
    {
        Product::factory()->published()->create();
        Product::factory()->create();
        Article::factory()->published()->create();
        Article::factory()->create();

        $this->getJson('/api/v1/home')
            ->assertOk()
            ->assertJsonCount(1, 'data.latest_products')
            ->assertJsonCount(1, 'data.trending_products')
            ->assertJsonCount(1, 'data.latest_articles');
    }

    public function test_public_api_is_rate_limited(): void
    {
        $this->getJson('/api/v1/categories')->assertHeader('X-RateLimit-Limit', '120');
    }
}
