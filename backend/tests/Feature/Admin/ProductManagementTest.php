<?php

namespace Tests\Feature\Admin;

use App\Models\AffiliateClick;
use App\Models\Article;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Media;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->actingAs(User::factory()->create(), 'web');
    }

    public function test_index_lists_drafts_and_filters_by_status(): void
    {
        $draft = Product::factory()->create();
        Product::factory()->published()->create();

        $response = $this->getJson('/api/v1/admin/products?status=draft');

        $response->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $draft->id)
            ->assertJsonPath('data.0.is_live', false);
    }

    public function test_index_filters_by_category(): void
    {
        $category = Category::factory()->create();
        $match = Product::factory()->for($category)->create();
        Product::factory()->create();

        $response = $this->getJson("/api/v1/admin/products?category_id={$category->id}");

        $response->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $match->id);
    }

    public function test_store_creates_a_draft_with_gallery_specifications_pros_and_cons(): void
    {
        [$first, $second] = Media::factory()->count(2)->create();

        $response = $this->postJson('/api/v1/admin/products', $this->payload([
            'images' => [
                ['media_id' => $second->id, 'alt_text' => 'Front'],
                ['media_id' => $first->id],
            ],
        ]));

        $response->assertCreated()
            ->assertJsonPath('data.slug', 'linen-throw')
            ->assertJsonPath('data.status', 'draft')
            ->assertJsonPath('data.published_at', null)
            ->assertJsonPath('data.specifications.0', ['label' => 'Material', 'value' => 'Linen'])
            ->assertJsonPath('data.pros', ['Soft'])
            ->assertJsonPath('data.images.0.media_id', $second->id)
            ->assertJsonPath('data.images.0.alt_text', 'Front')
            ->assertJsonPath('data.images.1.media_id', $first->id);
        $productId = $response->json('data.id');
        $this->assertDatabaseHas('product_images', ['product_id' => $productId, 'media_id' => $second->id, 'display_order' => 0]);
        $this->assertDatabaseHas('product_images', ['product_id' => $productId, 'media_id' => $first->id, 'display_order' => 1]);
    }

    public function test_publishing_without_a_date_publishes_now(): void
    {
        $this->freezeSecond();

        $response = $this->postJson('/api/v1/admin/products', $this->payload(['status' => 'published']));

        $response->assertCreated()->assertJsonPath('data.is_live', true);
        $this->assertDatabaseHas('products', ['slug' => 'linen-throw', 'status' => 'published', 'published_at' => now()->toDateTimeString()]);
    }

    public function test_publishing_with_a_future_date_schedules_the_product(): void
    {
        $response = $this->postJson('/api/v1/admin/products', $this->payload([
            'status' => 'published',
            'published_at' => now()->addWeek()->toIso8601String(),
        ]));

        $response->assertCreated()->assertJsonPath('data.status', 'published')->assertJsonPath('data.is_live', false);
    }

    public function test_store_rejects_invalid_content(): void
    {
        $media = Media::factory()->create();

        $response = $this->postJson('/api/v1/admin/products', $this->payload([
            'category_id' => 999999,
            'rating' => 11,
            'short_description' => str_repeat('a', 301),
            'specifications' => [['label' => 'Material']],
            'images' => [['media_id' => $media->id], ['media_id' => $media->id]],
        ]));

        $response->assertUnprocessable()
            ->assertJsonValidationErrors([
                'category_id',
                'rating',
                'short_description',
                'specifications.0.value',
                'images.1.media_id' => 'Each image can only appear once in the gallery.',
            ]);
        $this->assertDatabaseCount('products', 0);
    }

    public function test_update_without_images_keeps_the_gallery(): void
    {
        $product = Product::factory()->create();
        $media = Media::factory()->create();
        $product->images()->create(['media_id' => $media->id, 'display_order' => 0]);

        $response = $this->putJson("/api/v1/admin/products/{$product->id}", $this->payload(['slug' => $product->slug, 'name' => 'Renamed']));

        $response->assertOk()->assertJsonPath('data.name', 'Renamed')->assertJsonCount(1, 'data.images');
    }

    public function test_update_replaces_and_reorders_the_gallery(): void
    {
        $product = Product::factory()->create();
        [$kept, $removed, $added] = Media::factory()->count(3)->create();
        $product->images()->createMany([
            ['media_id' => $kept->id, 'display_order' => 0],
            ['media_id' => $removed->id, 'display_order' => 1],
        ]);

        $this->putJson("/api/v1/admin/products/{$product->id}", $this->payload([
            'slug' => $product->slug,
            'images' => [['media_id' => $added->id], ['media_id' => $kept->id]],
        ]))->assertOk();

        $this->assertSame([$added->id, $kept->id], $product->images()->pluck('media_id')->all());
        $this->assertModelExists($removed);
    }

    public function test_unpublishing_returns_the_product_to_draft(): void
    {
        $product = Product::factory()->published()->create();

        $response = $this->putJson("/api/v1/admin/products/{$product->id}", $this->payload(['slug' => $product->slug, 'status' => 'draft']));

        $response->assertOk()->assertJsonPath('data.is_live', false);
        $this->getJson("/api/v1/products/{$product->slug}")->assertNotFound();
    }

    public function test_product_with_click_history_must_be_archived_instead_of_deleted(): void
    {
        $product = Product::factory()->published()->create();
        AffiliateClick::factory()->for($product)->create();

        $response = $this->deleteJson("/api/v1/admin/products/{$product->id}");

        $response->assertConflict()
            ->assertJsonPath('message', 'This product has click history or appears in articles or collections. Archive it instead.');
        $this->assertModelExists($product);
    }

    public function test_product_used_in_an_article_cannot_be_deleted(): void
    {
        $product = Product::factory()->create();
        Article::factory()->create()->products()->attach($product, ['display_order' => 0, 'note' => null]);

        $this->deleteJson("/api/v1/admin/products/{$product->id}")->assertConflict();

        $this->assertModelExists($product);
    }

    public function test_unused_product_is_deleted_with_its_gallery_rows(): void
    {
        $product = Product::factory()->create();
        $media = Media::factory()->create();
        $product->images()->create(['media_id' => $media->id, 'display_order' => 0]);

        $this->deleteJson("/api/v1/admin/products/{$product->id}")->assertNoContent();

        $this->assertModelMissing($product);
        $this->assertDatabaseMissing('product_images', ['product_id' => $product->id]);
        $this->assertModelExists($media);
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function payload(array $overrides = []): array
    {
        return [
            'category_id' => Category::factory()->create()->id,
            'brand_id' => Brand::factory()->create()->id,
            'name' => 'Linen Throw',
            'short_description' => 'A washed linen throw.',
            'description' => 'Long description.',
            'specifications' => [['label' => 'Material', 'value' => 'Linen']],
            'pros' => ['Soft'],
            'cons' => ['Creases'],
            'rating' => 8,
            'status' => 'draft',
            ...$overrides,
        ];
    }
}
