<?php

namespace Tests\Feature\Admin;

use App\Models\AffiliateClick;
use App\Models\AffiliateLink;
use App\Models\AffiliateProgram;
use App\Models\Merchant;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/** Merchants, affiliate programs and product affiliate links (admins only). */
class AffiliateManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_editors_cannot_manage_affiliate_links(): void
    {
        $this->actingAs(User::factory()->create(), 'web');
        $link = AffiliateLink::factory()->create();

        $this->putJson("/api/v1/admin/affiliate-links/{$link->id}", $this->linkPayload($link->affiliate_program_id, ['destination_url' => 'https://evil.example/']))
            ->assertForbidden();

        $this->assertDatabaseHas('affiliate_links', ['id' => $link->id, 'destination_url' => $link->destination_url]);
    }

    public function test_merchant_requires_an_https_website(): void
    {
        $this->actingAsAdmin();

        $response = $this->postJson('/api/v1/admin/merchants', ['name' => 'Shop', 'website_url' => 'http://shop.example', 'status' => 'active']);

        $response->assertUnprocessable()->assertJsonValidationErrors(['website_url']);
        $this->assertDatabaseCount('merchants', 0);
    }

    public function test_merchant_with_programs_cannot_be_deleted(): void
    {
        $this->actingAsAdmin();
        $program = AffiliateProgram::factory()->create();

        $response = $this->deleteJson("/api/v1/admin/merchants/{$program->merchant_id}");

        $response->assertConflict()->assertJsonPath('message', 'This merchant has 1 affiliate program(s). Set it to inactive instead.');
        $this->assertModelExists($program->merchant);
    }

    public function test_program_stores_tracking_identifiers_as_name_value_pairs(): void
    {
        $this->actingAsAdmin();
        $merchant = Merchant::factory()->create();

        $response = $this->postJson('/api/v1/admin/affiliate-programs', [
            'merchant_id' => $merchant->id,
            'program_name' => 'Associates US',
            'region' => 'US',
            'tracking_configuration' => ['tag' => 'orlune-20'],
            'status' => 'active',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.tracking_configuration', ['tag' => 'orlune-20'])
            ->assertJsonPath('data.merchant.name', $merchant->name);
        $this->assertDatabaseHas('affiliate_programs', ['program_name' => 'Associates US', 'merchant_id' => $merchant->id]);
    }

    public function test_program_rejects_a_list_as_tracking_configuration(): void
    {
        $this->actingAsAdmin();

        $response = $this->postJson('/api/v1/admin/affiliate-programs', [
            'merchant_id' => Merchant::factory()->create()->id,
            'program_name' => 'Associates US',
            'tracking_configuration' => ['orlune-20'],
            'status' => 'active',
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['tracking_configuration' => 'Tracking configuration must be name and value pairs.']);
    }

    public function test_link_is_created_for_a_product(): void
    {
        $this->actingAsAdmin();
        $product = Product::factory()->create();
        $program = AffiliateProgram::factory()->create();

        $response = $this->postJson("/api/v1/admin/products/{$product->id}/affiliate-links", $this->linkPayload($program->id));

        $response->assertCreated()
            ->assertJsonPath('data.product_id', $product->id)
            ->assertJsonPath('data.destination_url', 'https://shop.example/p/123?tag=orlune-20')
            ->assertJsonPath('data.affiliate_program.merchant.id', $program->merchant_id);
        $this->assertDatabaseHas('affiliate_links', ['product_id' => $product->id, 'affiliate_program_id' => $program->id]);
    }

    /** @return array<string, array{string, string}> */
    public static function invalidDestinations(): array
    {
        return [
            'plain http' => ['http://shop.example/p/1', 'The destination URL must be a valid https:// link.'],
            'javascript' => ['javascript:alert(1)', 'The destination URL must be a valid https:// link.'],
            'credentials' => ['https://user:pass@shop.example/p/1', 'The destination URL must not contain a username or password.'],
        ];
    }

    #[DataProvider('invalidDestinations')]
    public function test_link_rejects_unsafe_destinations(string $url, string $message): void
    {
        $this->actingAsAdmin();
        $product = Product::factory()->create();

        $response = $this->postJson(
            "/api/v1/admin/products/{$product->id}/affiliate-links",
            $this->linkPayload(AffiliateProgram::factory()->create()->id, ['destination_url' => $url]),
        );

        $response->assertUnprocessable()->assertJsonValidationErrors(['destination_url' => $message]);
        $this->assertDatabaseCount('affiliate_links', 0);
    }

    public function test_making_a_link_primary_demotes_the_previous_primary(): void
    {
        $this->actingAsAdmin();
        $product = Product::factory()->create();
        $previous = AffiliateLink::factory()->for($product)->primary()->create();
        $link = AffiliateLink::factory()->for($product)->create();

        $response = $this->putJson("/api/v1/admin/affiliate-links/{$link->id}", $this->linkPayload($link->affiliate_program_id, ['is_primary' => true]));

        $response->assertOk()->assertJsonPath('data.is_primary', true);
        $this->assertDatabaseHas('affiliate_links', ['id' => $previous->id, 'is_primary' => false]);
        $this->assertDatabaseHas('affiliate_links', ['id' => $link->id, 'is_primary' => true]);
    }

    public function test_index_lists_a_products_links_primary_first(): void
    {
        $this->actingAsAdmin();
        $product = Product::factory()->create();
        AffiliateLink::factory()->for($product)->create();
        $primary = AffiliateLink::factory()->for($product)->primary()->create();
        AffiliateLink::factory()->create();

        $response = $this->getJson("/api/v1/admin/products/{$product->id}/affiliate-links");

        $response->assertOk()->assertJsonCount(2, 'data')->assertJsonPath('data.0.id', $primary->id);
    }

    public function test_link_with_clicks_must_be_disabled_instead_of_deleted(): void
    {
        $this->actingAsAdmin();
        $link = AffiliateLink::factory()->create();
        AffiliateClick::factory()->create(['affiliate_link_id' => $link->id, 'product_id' => $link->product_id]);

        $response = $this->deleteJson("/api/v1/admin/affiliate-links/{$link->id}");

        $response->assertConflict()->assertJsonPath('message', 'This link has click history. Set it to inactive instead.');
        $this->assertModelExists($link);
    }

    public function test_unused_link_can_be_deleted(): void
    {
        $this->actingAsAdmin();
        $link = AffiliateLink::factory()->create();

        $this->deleteJson("/api/v1/admin/affiliate-links/{$link->id}")->assertNoContent();

        $this->assertModelMissing($link);
    }

    private function actingAsAdmin(): void
    {
        $this->actingAs(User::factory()->admin()->create(), 'web');
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function linkPayload(int $programId, array $overrides = []): array
    {
        return [
            'affiliate_program_id' => $programId,
            'destination_url' => 'https://shop.example/p/123?tag=orlune-20',
            'tracking_label' => 'product-page',
            'is_primary' => false,
            'status' => 'active',
            ...$overrides,
        ];
    }
}
