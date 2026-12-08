<?php

namespace App\Support;

use Illuminate\Http\Request;

/** Recognises obvious bots and link previewers, whose visits and clicks are not counted. */
class AutomatedTraffic
{
    private const BOT_PATTERN = '/bot|crawl|spider|slurp|facebookexternalhit|preview|headless|lighthouse/i';

    public static function detect(Request $request): bool
    {
        $agent = (string) $request->userAgent();

        return $agent === '' || preg_match(self::BOT_PATTERN, $agent) === 1;
    }

    /** Only the host of the page that sent the visitor (e.g. "www.pinterest.com"), never the full URL. */
    public static function referrerHost(?string $referrer): ?string
    {
        $host = parse_url((string) $referrer, PHP_URL_HOST);

        return is_string($host) && $host !== '' ? mb_substr(mb_strtolower($host), 0, 255) : null;
    }
}
