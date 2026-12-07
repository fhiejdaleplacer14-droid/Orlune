<?php

namespace Tests\Feature\Admin;

use App\Models\Article;
use App\Models\Category;
use App\Models\Media;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CategoryManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->actingAs(User::factory()->create(), 'web');
    }

    public function test_index_includes_hidden_categories_with_usage_counts(): void
    {
        $hidden = Category::factory()->hidden()->create(['name' => 'Archive Room']);
        Product::factory()->count(2)->for($hidden)->create();

        $response = $this->getJson('/api/v1/admin/categories');

        $response->assertOk()
            ->assertJsonPath('data.0.id', $hidden->id)
            ->assertJsonPath('data.0.status', 'hidden')
            ->assertJsonPath('data.0.products_count', 2)
            ->assertJsonPath('data.0.articles_count', 0);
    }

    public function test_index_search_treats_wildcards_literally(): void
    {
        Category::factory()->create(['name' => 'Lighting']);
        Category::factory()->create(['name' => '100% Linen']);

        $response = $this->getJson('/api/v1/admin/categories?q=%25');

        $response->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.name', '100% Linen');
    }

    public function test_store_generates_the_slug_from_the_name(): void
    {
        $image = Media::factory()->create();

        $response = $this->postJson('/api/v1/admin/categories', [
            'name' => 'Home Office',
            'status' => 'active',
            'image_media_id' => $image->id,
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.slug', 'home-office')
            ->assertJsonPath('data.image.id', $image->id);
        $this->assertDatabaseHas('categories', ['name' => 'Home Office', 'slug' => 'home-office', 'image_media_id' => $image->id]);
    }

    public function test_store_rejects_a_taken_or_malformed_slug(): void
    {
        Category::factory()->create(['slug' => 'lighting']);

        $this->postJson('/api/v1/admin/categories', ['name' => 'Lighting', 'status' => 'active'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['slug' => 'The slug has already been taken.']);

        $this->postJson('/api/v1/admin/categories', ['name' => 'Lamps', 'slug' => 'Lamps & Lights', 'status' => 'active'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['slug' => 'The slug field format is invalid.']);

        $this->assertDatabaseCount('categories', 1);
    }

    public function test_store_requires_name_and_status(): void
    {
        $response = $this->postJson('/api/v1/admin/categories', []);

        $response->assertUnprocessable()->assertJsonValidationErrors(['name', 'status']);
    }

    public function test_update_keeps_its_own_slug_and_changes_fields(): void
    {
        $category = Category::factory()->create(['slug' => 'lighting']);

        $response = $this->putJson("/api/v1/admin/categories/{$category->id}", [
            'name' => 'Lighting & Lamps',
            'slug' => 'lighting',
            'status' => 'hidden',
            'meta_title' => 'Lighting picks',
        ]);

        $response->assertOk()->assertJsonPath('data.status', 'hidden');
        $this->assertDatabaseHas('categories', ['id' => $category->id, 'name' => 'Lighting & Lamps', 'status' => 'hidden', 'meta_title' => 'Lighting picks']);
    }

    public function test_unused_category_can_be_deleted(): void
    {
        $category = Category::factory()->create();

        $this->deleteJson("/api/v1/admin/categories/{$category->id}")->assertNoContent();

        $this->assertModelMissing($category);
    }

    public function test_category_in_use_cannot_be_deleted(): void
    {
        $category = Category::factory()->create();
        Product::factory()->for($category)->create();
        Article::factory()->for($category)->create();

        $response = $this->deleteJson("/api/v1/admin/categories/{$category->id}");

        $response->assertConflict()
            ->assertJsonPath('message', "Move this category's 1 product(s) and 1 article(s) to another category first.");
        $this->assertModelExists($category);
    }

    public function test_unknown_category_returns_not_found(): void
    {
        $this->getJson('/api/v1/admin/categories/999999')->assertNotFound();
    }
}
