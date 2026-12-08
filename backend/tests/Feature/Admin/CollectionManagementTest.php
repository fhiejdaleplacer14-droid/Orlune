<?php

namespace Tests\Feature\Admin;

use App\Models\Collection;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CollectionManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->actingAs(User::factory()->create(), 'web');
    }

    public function test_creating_a_collection_keeps_the_product_order(): void
    {
        [$a, $b, $c] = Product::factory()->count(3)->create();

        $response = $this->postJson('/api/v1/admin/collections', [
            'name' => 'Work to Weekend',
            'status' => 'draft',
            'products' => [$c->id, $a->id, $b->id],
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.slug', 'work-to-weekend')
            ->assertJsonPath('data.products_count', 3)
            ->assertJsonPath('data.products.0.id', $c->id)
            ->assertJsonPath('data.products.2.id', $b->id);
    }

    public function test_reordering_and_removing_products(): void
    {
        $collection = Collection::factory()->create();
        [$a, $b] = Product::factory()->count(2)->create();
        $collection->products()->attach([$a->id => ['display_order' => 0], $b->id => ['display_order' => 1]]);

        $this->putJson("/api/v1/admin/collections/{$collection->id}", [
            'name' => $collection->name,
            'slug' => $collection->slug,
            'status' => 'draft',
            'products' => [$b->id],
        ])->assertOk()->assertJsonCount(1, 'data.products')->assertJsonPath('data.products.0.id', $b->id);
    }

    public function test_publishing_sets_the_date_once(): void
    {
        $collection = Collection::factory()->create();
        $payload = ['name' => $collection->name, 'slug' => $collection->slug, 'status' => 'published'];

        $this->putJson("/api/v1/admin/collections/{$collection->id}", $payload)->assertOk()->assertJsonPath('data.is_live', true);
        $firstDate = $collection->fresh()->published_at;

        $this->travel(1)->day();
        $this->putJson("/api/v1/admin/collections/{$collection->id}", [...$payload, 'status' => 'draft'])->assertOk();
        $this->putJson("/api/v1/admin/collections/{$collection->id}", $payload)->assertOk();

        $this->assertTrue($firstDate->equalTo($collection->fresh()->published_at));
    }

    public function test_duplicate_products_are_rejected(): void
    {
        $product = Product::factory()->create();

        $this->postJson('/api/v1/admin/collections', ['name' => 'Twice', 'status' => 'draft', 'products' => [$product->id, $product->id]])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['products.1' => 'Each product can only appear once in a collection.']);
    }

    public function test_deleting_a_collection_leaves_its_products(): void
    {
        $collection = Collection::factory()->create();
        $product = Product::factory()->create();
        $collection->products()->attach($product, ['display_order' => 0]);

        $this->deleteJson("/api/v1/admin/collections/{$collection->id}")->assertNoContent();

        $this->assertModelMissing($collection);
        $this->assertModelExists($product);
    }
}
