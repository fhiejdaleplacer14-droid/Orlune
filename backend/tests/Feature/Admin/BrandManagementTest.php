<?php

namespace Tests\Feature\Admin;

use App\Models\Brand;
use App\Models\Media;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BrandManagementTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->actingAs(User::factory()->create(), 'web');
    }

    public function test_store_creates_a_brand_with_a_logo(): void
    {
        $logo = Media::factory()->create();

        $response = $this->postJson('/api/v1/admin/brands', ['name' => 'Maison Lune', 'logo_media_id' => $logo->id]);

        $response->assertCreated()
            ->assertJsonPath('data.slug', 'maison-lune')
            ->assertJsonPath('data.logo.public_id', $logo->cloudinary_public_id);
        $this->assertDatabaseHas('brands', ['slug' => 'maison-lune', 'logo_media_id' => $logo->id]);
    }

    public function test_store_rejects_an_unknown_logo(): void
    {
        $response = $this->postJson('/api/v1/admin/brands', ['name' => 'Maison Lune', 'logo_media_id' => 999999]);

        $response->assertUnprocessable()->assertJsonValidationErrors(['logo_media_id']);
        $this->assertDatabaseCount('brands', 0);
    }

    public function test_update_changes_brand_details(): void
    {
        $brand = Brand::factory()->create();

        $response = $this->putJson("/api/v1/admin/brands/{$brand->id}", ['name' => 'Renamed', 'slug' => 'renamed', 'description' => 'Small studio.']);

        $response->assertOk()->assertJsonPath('data.name', 'Renamed');
        $this->assertDatabaseHas('brands', ['id' => $brand->id, 'slug' => 'renamed', 'description' => 'Small studio.']);
    }

    public function test_brand_with_products_cannot_be_deleted(): void
    {
        $brand = Brand::factory()->create();
        Product::factory()->for($brand)->create();

        $response = $this->deleteJson("/api/v1/admin/brands/{$brand->id}");

        $response->assertConflict()->assertJsonPath('message', "Reassign this brand's 1 product(s) first.");
        $this->assertModelExists($brand);
    }

    public function test_unused_brand_can_be_deleted(): void
    {
        $brand = Brand::factory()->create();

        $this->deleteJson("/api/v1/admin/brands/{$brand->id}")->assertNoContent();

        $this->assertModelMissing($brand);
    }
}
