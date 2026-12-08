<?php

namespace App\Providers;

use App\Enums\UserRole;
use App\Models\User;
use App\Support\PublicSiteCache;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // One per request, so many admin changes in one request trigger a single site refresh.
        $this->app->scoped(PublicSiteCache::class);
    }

    public function boot(): void
    {
        // Outside production: fail loudly on lazy loading (N+1), unknown attributes and silently dropped fields.
        Model::shouldBeStrict(! $this->app->isProduction());

        // Admin auth is cookie sessions only (ADR-0001). Ignore bearer tokens so Sanctum never
        // looks for a personal_access_tokens table that ORLUNE deliberately does not have.
        Sanctum::getAccessTokenFromRequestUsing(fn (): ?string => null);

        // Admin areas. Editors manage the catalog; only admins touch affiliate money flows.
        Gate::define('manage-catalog', fn (User $user): bool => in_array($user->role, [UserRole::Admin, UserRole::Editor], true));
        Gate::define('manage-affiliates', fn (User $user): bool => $user->isAdmin());
        // Site-wide settings and visitor messages: admins only.
        Gate::define('manage-site', fn (User $user): bool => $user->isAdmin());

        // Cloudinary API client: short timeouts so an outage can't hang admin requests.
        Http::macro('cloudinary', fn (): PendingRequest => Http::baseUrl('https://api.cloudinary.com/v1_1/'.config('services.cloudinary.cloud_name'))
            ->connectTimeout(3)
            ->timeout(15)
            ->acceptJson());

        // Public read API: generous for people, limiting for scrapers.
        RateLimiter::for('public-api', fn (Request $request) => Limit::perMinute(120)->by($request->ip()));
        RateLimiter::for('affiliate-clicks', fn (Request $request) => Limit::perMinute(30)->by($request->ip()));
        RateLimiter::for('page-views', fn (Request $request) => Limit::perMinute(120)->by($request->ip()));
        RateLimiter::for('contact', fn (Request $request) => Limit::perHour(5)->by($request->ip()));

        // Login: per account and address, so one network can't lock out an account and guessing stays slow.
        RateLimiter::for('admin-login', fn (Request $request) => Limit::perMinute(5)->by(
            Str::transliterate(Str::lower($request->string('email')->toString())).'|'.$request->ip()
        ));

        // Authenticated admin API: per user, high enough for bulk editing sessions.
        RateLimiter::for('admin-api', fn (Request $request) => Limit::perMinute(300)->by(
            $request->user()?->getAuthIdentifier() ?? $request->ip()
        ));
    }
}
