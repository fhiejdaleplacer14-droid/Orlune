<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;

class SettingsController extends Controller
{
    /** Settings the public site may read. Anything not listed here stays private. */
    public const PUBLIC_KEYS = ['site_name', 'tagline', 'contact_email', 'default_seo', 'affiliate_disclosure', 'amazon_associates_disclosure', 'social_links'];

    public function __invoke(): JsonResponse
    {
        $stored = SiteSetting::query()->whereIn('key', self::PUBLIC_KEYS)->pluck('value', 'key');

        $settings = collect(self::PUBLIC_KEYS)->mapWithKeys(fn (string $key) => [$key => $stored[$key] ?? null]);

        // Always an object, even when no social links are set.
        $settings['social_links'] = (object) ($settings['social_links'] ?? []);

        return response()->json(['data' => $settings]);
    }
}
