<?php

namespace Tests\Feature\Admin;

use App\Models\Media;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/** Cloudinary-backed media library. All Cloudinary traffic is faked. */
class MediaManagementTest extends TestCase
{
    use RefreshDatabase;

    private const ASSET_URL = 'https://api.cloudinary.com/v1_1/demo/resources/image/upload/orlune/abc123';

    private const DESTROY_URL = 'https://api.cloudinary.com/v1_1/demo/image/destroy';

    private User $editor;

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'services.cloudinary.cloud_name' => 'demo',
            'services.cloudinary.api_key' => '123456',
            'services.cloudinary.api_secret' => 'test-secret',
            'services.cloudinary.folder' => 'orlune',
        ]);
        Http::preventStrayRequests();

        $this->editor = User::factory()->create();
        $this->actingAs($this->editor, 'web');
    }

    public function test_signature_signs_folder_formats_and_timestamp_without_exposing_the_secret(): void
    {
        $this->travelTo('2026-01-01 00:00:00');

        $response = $this->postJson('/api/v1/admin/media/signature');

        $response->assertOk()
            ->assertExactJson(['data' => [
                'allowed_formats' => 'jpg,png,webp,avif',
                'folder' => 'orlune',
                'timestamp' => 1767225600,
                'signature' => '916d39227870ca62c61805afaec6de9a07d22b6d',
                'api_key' => '123456',
                'upload_url' => 'https://api.cloudinary.com/v1_1/demo/image/upload',
                'max_bytes' => 10485760,
            ]]);
    }

    public function test_signature_explains_when_cloudinary_is_not_configured(): void
    {
        config(['services.cloudinary.api_secret' => null]);

        $response = $this->postJson('/api/v1/admin/media/signature');

        $response->assertServiceUnavailable()->assertJsonPath('message', 'Image uploads are not set up yet: Cloudinary keys are missing.');
    }

    public function test_registering_reads_the_real_metadata_from_cloudinary(): void
    {
        Http::fake([self::ASSET_URL => Http::response($this->asset())]);

        $response = $this->postJson('/api/v1/admin/media', ['public_id' => 'orlune/abc123', 'alt_text' => 'Linen throw']);

        $response->assertCreated()
            ->assertJsonPath('data.public_id', 'orlune/abc123')
            ->assertJsonPath('data.width', 1600);
        $this->assertDatabaseHas('media', [
            'cloudinary_public_id' => 'orlune/abc123',
            'secure_url' => 'https://res.cloudinary.com/demo/image/upload/v1/orlune/abc123.webp',
            'format' => 'webp',
            'width' => 1600,
            'height' => 1200,
            'bytes' => 245000,
            'alt_text' => 'Linen throw',
            'uploaded_by' => $this->editor->id,
        ]);
        Http::assertSent(fn (Request $request): bool => $request->url() === self::ASSET_URL
            && $request->hasHeader('Authorization', 'Basic '.base64_encode('123456:test-secret')));
    }

    public function test_registering_an_image_outside_the_orlune_folder_is_refused(): void
    {
        $response = $this->postJson('/api/v1/admin/media', ['public_id' => 'someone-else/abc123']);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['public_id' => 'Only images uploaded through the ORLUNE admin can be added.']);
        Http::assertNothingSent();
    }

    public function test_registering_the_same_image_twice_returns_the_existing_record(): void
    {
        $media = Media::factory()->create(['cloudinary_public_id' => 'orlune/abc123']);

        $response = $this->postJson('/api/v1/admin/media', ['public_id' => 'orlune/abc123']);

        $response->assertOk()->assertJsonPath('data.id', $media->id);
        $this->assertDatabaseCount('media', 1);
        Http::assertNothingSent();
    }

    /** @return array<string, array{array<string, mixed>}> */
    public static function rejectedUploads(): array
    {
        return [
            'larger than 10 MB' => [['bytes' => 11 * 1024 * 1024]],
            'not an allowed format' => [['format' => 'svg']],
        ];
    }

    /** @param array<string, mixed> $asset */
    #[DataProvider('rejectedUploads')]
    public function test_rejected_upload_is_deleted_from_cloudinary(array $asset): void
    {
        Http::fake([
            self::ASSET_URL => Http::response($this->asset($asset)),
            self::DESTROY_URL => Http::response(['result' => 'ok']),
        ]);

        $response = $this->postJson('/api/v1/admin/media', ['public_id' => 'orlune/abc123']);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['public_id' => 'Images must be JPG, PNG, WebP or AVIF and at most 10 MB.']);
        $this->assertDatabaseCount('media', 0);
        Http::assertSent(fn (Request $request): bool => $request->url() === self::DESTROY_URL && $request['public_id'] === 'orlune/abc123');
    }

    public function test_image_in_use_cannot_be_deleted(): void
    {
        $media = Media::factory()->create();
        Product::factory()->create()->images()->create(['media_id' => $media->id, 'display_order' => 0]);

        $response = $this->deleteJson("/api/v1/admin/media/{$media->id}");

        $response->assertConflict();
        $this->assertModelExists($media);
        Http::assertNothingSent();
    }

    public function test_unused_image_is_deleted_from_cloudinary_then_from_the_library(): void
    {
        Http::fake([self::DESTROY_URL => Http::response(['result' => 'ok'])]);
        $media = Media::factory()->create(['cloudinary_public_id' => 'orlune/abc123']);

        $this->deleteJson("/api/v1/admin/media/{$media->id}")->assertNoContent();

        $this->assertModelMissing($media);
        Http::assertSent(fn (Request $request): bool => $request->url() === self::DESTROY_URL
            && $request['public_id'] === 'orlune/abc123'
            && $request['invalidate'] === 'true'
            && strlen($request['signature']) === 40);
    }

    public function test_image_stays_in_the_library_when_cloudinary_cannot_delete_it(): void
    {
        Http::fake([self::DESTROY_URL => Http::response(['error' => ['message' => 'Server error']], 500)]);
        $media = Media::factory()->create();

        $response = $this->deleteJson("/api/v1/admin/media/{$media->id}");

        $response->assertStatus(502)->assertJsonPath('message', 'Cloudinary could not delete the image. Try again.');
        $this->assertModelExists($media);
    }

    public function test_alt_text_can_be_updated(): void
    {
        $media = Media::factory()->create();

        $this->putJson("/api/v1/admin/media/{$media->id}", ['alt_text' => 'Oak side table'])->assertOk();

        $this->assertDatabaseHas('media', ['id' => $media->id, 'alt_text' => 'Oak side table']);
    }

    /**
     * Cloudinary Admin API resource payload (fields ORLUNE reads).
     *
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function asset(array $overrides = []): array
    {
        return [
            'public_id' => 'orlune/abc123',
            'format' => 'webp',
            'resource_type' => 'image',
            'bytes' => 245000,
            'width' => 1600,
            'height' => 1200,
            'secure_url' => 'https://res.cloudinary.com/demo/image/upload/v1/orlune/abc123.webp',
            ...$overrides,
        ];
    }
}
