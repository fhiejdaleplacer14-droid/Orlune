<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SettingsRequest;
use App\Models\AdminActivity;
use App\Models\SiteSetting;
use App\Support\PublicSiteCache;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

/** Website settings, stored one key per row in `site_settings`. Admin only. */
class SettingsController extends Controller
{
    public const SOCIAL_NETWORKS = ['instagram', 'pinterest', 'tiktok', 'facebook', 'youtube'];

    /** Every setting the admin can edit, with the value used when none is stored. */
    private const DEFAULTS = [
        'site_name' => 'ORLUNE',
        'tagline' => null,
        'contact_email' => null,
        'social_links' => [],
        'default_seo' => ['title' => 'ORLUNE', 'description' => ''],
        'affiliate_disclosure' => '',
        'amazon_associates_disclosure' => null,
        'home_featured_article_id' => null,
        'home_featured_collection_ids' => [],
    ];

    public function show(): JsonResponse
    {
        return response()->json(['data' => $this->current()]);
    }

    public function update(SettingsRequest $request, PublicSiteCache $cache): JsonResponse
    {
        $values = $request->validated();
        // Keep only filled social links, in a fixed order.
        $values['social_links'] = collect(self::SOCIAL_NETWORKS)
            ->mapWithKeys(fn (string $network) => [$network => $values['social_links'][$network] ?? null])
            ->filter()
            ->all();

        DB::transaction(function () use ($values): void {
            foreach (array_keys(self::DEFAULTS) as $key) {
                $value = $values[$key] ?? null;
                // A cleared setting has no row, so its default applies (`value` can't be null).
                $value === null
                    ? SiteSetting::query()->where('key', $key)->delete()
                    : SiteSetting::query()->updateOrCreate(['key' => $key], ['value' => $value]);
            }

            AdminActivity::create([
                'user_id' => Auth::guard('web')->id(),
                'action' => 'updated',
                'subject_type' => 'site_settings',
                'subject_id' => null,
                'subject_label' => 'Website settings',
            ]);
        });

        $cache->refreshSoon();

        return response()->json(['data' => $this->current()]);
    }

    /** @return array<string, mixed> */
    private function current(): array
    {
        $stored = SiteSetting::query()->whereIn('key', array_keys(self::DEFAULTS))->pluck('value', 'key');
        $settings = collect(self::DEFAULTS)->map(fn (mixed $default, string $key) => $stored[$key] ?? $default)->all();
        $settings['social_links'] = (object) $settings['social_links'];

        return $settings;
    }
}
