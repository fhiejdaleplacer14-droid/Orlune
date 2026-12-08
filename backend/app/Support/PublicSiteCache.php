<?php

namespace App\Support;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Asks the Next.js site to drop its cached pages after an admin change, so edits show up at once.
 * One call per request, made after the response is ready. If the site can't be reached the save
 * still succeeds: pages then refresh on their own within minutes (cacheLife "minutes").
 */
class PublicSiteCache
{
    /** Cache tags used by the public site's fetchers (frontend/src/lib/api/public.ts). Detail pages share these. */
    public const TAGS = ['home', 'products', 'articles', 'categories', 'brands', 'collections', 'settings'];

    private bool $pending = false;

    public function refreshSoon(): void
    {
        if ($this->pending) {
            return;
        }

        $this->pending = true;
        app()->terminating(fn () => $this->refreshNow());
    }

    public function refreshNow(): void
    {
        $this->pending = false;
        $url = config('services.frontend.revalidate_url');
        $secret = config('services.frontend.revalidate_secret');

        if (blank($url) || blank($secret)) {
            return;
        }

        try {
            Http::timeout(3)
                ->withHeaders(['X-Revalidate-Secret' => $secret])
                ->post($url, ['tags' => self::TAGS])
                ->throw();
        } catch (Throwable $exception) {
            Log::warning('Public site refresh failed; pages will update within minutes.', ['error' => $exception->getMessage()]);
        }
    }
}
