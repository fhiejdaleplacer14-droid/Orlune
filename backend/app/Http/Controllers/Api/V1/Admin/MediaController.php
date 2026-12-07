<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\IndexRequest;
use App\Http\Requests\Admin\RegisterMediaRequest;
use App\Http\Requests\Admin\UpdateMediaRequest;
use App\Http\Resources\Admin\MediaResource;
use App\Models\Media;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Response as CloudinaryResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;

/**
 * Media library backed by Cloudinary (brief §9). Files go straight from the browser to Cloudinary
 * with a short-lived signature from signature(); only metadata is stored in PostgreSQL.
 * The API secret never leaves this server.
 */
class MediaController extends Controller
{
    public function index(IndexRequest $request): AnonymousResourceCollection
    {
        $media = Media::query()
            ->when($request->searchPattern(), fn ($query, string $pattern) => $query->where(
                fn ($query) => $query->whereLike('alt_text', $pattern)->orWhereLike('cloudinary_public_id', $pattern)
            ))
            ->latest('id')
            ->paginate($request->perPage())
            ->withQueryString();

        return MediaResource::collection($media);
    }

    /** Parameters for one signed direct upload. Cloudinary rejects other folders and formats. */
    public function signature(): JsonResponse
    {
        $this->ensureConfigured();

        $params = [
            'allowed_formats' => implode(',', config('services.cloudinary.allowed_formats')),
            'folder' => config('services.cloudinary.folder'),
            'timestamp' => now()->timestamp,
        ];

        return response()->json(['data' => [
            ...$params,
            'signature' => $this->sign($params),
            'api_key' => config('services.cloudinary.api_key'),
            'upload_url' => 'https://api.cloudinary.com/v1_1/'.config('services.cloudinary.cloud_name').'/image/upload',
            'max_bytes' => config('services.cloudinary.max_bytes'),
        ]]);
    }

    /**
     * Records an uploaded image after reading its real format, size and dimensions from Cloudinary
     * (the browser's word is not trusted). Registering the same image twice returns the existing record.
     */
    public function store(RegisterMediaRequest $request): MediaResource
    {
        $publicId = $request->validated('public_id');

        $existing = Media::firstWhere('cloudinary_public_id', $publicId);
        if ($existing) {
            return MediaResource::make($existing);
        }

        $this->ensureConfigured();
        $asset = $this->fetchAsset($publicId);

        if (! in_array($asset->json('format'), config('services.cloudinary.allowed_formats'), true)
            || $asset->json('bytes') > config('services.cloudinary.max_bytes')) {
            $this->destroyAtCloudinary($publicId);

            throw ValidationException::withMessages(['public_id' => 'Images must be JPG, PNG, WebP or AVIF and at most 10 MB.']);
        }

        $media = Media::create([
            'cloudinary_public_id' => $publicId,
            'secure_url' => $asset->json('secure_url'),
            'format' => $asset->json('format'),
            'width' => $asset->json('width'),
            'height' => $asset->json('height'),
            'bytes' => $asset->json('bytes'),
            'alt_text' => $request->validated('alt_text'),
            'uploaded_by' => $request->user()->getAuthIdentifier(),
        ]);

        return MediaResource::make($media);
    }

    public function show(Media $media): MediaResource
    {
        return MediaResource::make($media);
    }

    public function update(UpdateMediaRequest $request, Media $media): MediaResource
    {
        $media->update($request->validated());

        return MediaResource::make($media);
    }

    /** Deletes an unused image from Cloudinary (and its CDN cache), then the record. */
    public function destroy(Media $media): JsonResponse|Response
    {
        if ($media->isInUse()) {
            return response()->json([
                'message' => 'This image is still in use. Remove it from every product, category, brand, merchant, article and collection first.',
            ], Response::HTTP_CONFLICT);
        }

        $this->ensureConfigured();
        abort_unless($this->destroyAtCloudinary($media->cloudinary_public_id), Response::HTTP_BAD_GATEWAY, 'Cloudinary could not delete the image. Try again.');

        $media->delete();

        return response()->noContent();
    }

    private function ensureConfigured(): void
    {
        $configured = filled(config('services.cloudinary.cloud_name'))
            && filled(config('services.cloudinary.api_key'))
            && filled(config('services.cloudinary.api_secret'));

        abort_unless($configured, Response::HTTP_SERVICE_UNAVAILABLE, 'Image uploads are not set up yet: Cloudinary keys are missing.');
    }

    private function fetchAsset(string $publicId): CloudinaryResponse
    {
        try {
            $response = Http::cloudinary()
                ->withBasicAuth(config('services.cloudinary.api_key'), config('services.cloudinary.api_secret'))
                ->get("resources/image/upload/{$publicId}");
        } catch (ConnectionException) {
            abort(Response::HTTP_BAD_GATEWAY, 'Cloudinary could not be reached. Try again.');
        }

        if ($response->notFound()) {
            throw ValidationException::withMessages(['public_id' => 'That image was not found on Cloudinary. Upload it again.']);
        }

        abort_unless($response->successful(), Response::HTTP_BAD_GATEWAY, 'Cloudinary could not be reached. Try again.');

        return $response;
    }

    private function destroyAtCloudinary(string $publicId): bool
    {
        $params = ['invalidate' => 'true', 'public_id' => $publicId, 'timestamp' => now()->timestamp];

        try {
            $response = Http::cloudinary()->asForm()->post('image/destroy', [
                ...$params,
                'api_key' => config('services.cloudinary.api_key'),
                'signature' => $this->sign($params),
            ]);
        } catch (ConnectionException) {
            return false;
        }

        // "not found" means it is already gone, which is the outcome we want.
        return $response->successful() && in_array($response->json('result'), ['ok', 'not found'], true);
    }

    /**
     * Cloudinary request signature: SHA-1 of the alphabetically sorted "key=value" pairs joined
     * with "&", followed by the API secret. api_key, file and resource_type are never signed.
     *
     * @param  array<string, string|int>  $params
     */
    private function sign(array $params): string
    {
        ksort($params);

        return sha1(collect($params)->map(fn (string|int $value, string $key): string => "{$key}={$value}")->implode('&')
            .config('services.cloudinary.api_secret'));
    }
}
