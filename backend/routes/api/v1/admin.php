<?php

use App\Http\Controllers\Api\V1\Admin\AffiliateLinkController;
use App\Http\Controllers\Api\V1\Admin\AffiliateProgramController;
use App\Http\Controllers\Api\V1\Admin\AnalyticsController;
use App\Http\Controllers\Api\V1\Admin\ArticleController;
use App\Http\Controllers\Api\V1\Admin\AuthController;
use App\Http\Controllers\Api\V1\Admin\BrandController;
use App\Http\Controllers\Api\V1\Admin\CategoryController;
use App\Http\Controllers\Api\V1\Admin\CollectionController;
use App\Http\Controllers\Api\V1\Admin\ContactMessageController;
use App\Http\Controllers\Api\V1\Admin\DashboardController;
use App\Http\Controllers\Api\V1\Admin\MediaController;
use App\Http\Controllers\Api\V1\Admin\MerchantController;
use App\Http\Controllers\Api\V1\Admin\ProductController;
use App\Http\Controllers\Api\V1\Admin\SettingsController;
use App\Http\Controllers\Api\V1\Admin\TagController;
use Illuminate\Support\Facades\Route;

/*
| Admin API v1: Sanctum SPA cookie sessions (ADR-0001), only from SANCTUM_STATEFUL_DOMAINS.
| The browser first calls GET /sanctum/csrf-cookie, then sends X-XSRF-TOKEN on every write.
| Authorization is enforced here (gates in AppServiceProvider), never by hiding buttons in the frontend.
*/

Route::prefix('admin')->name('admin.')->group(function () {
    Route::post('login', [AuthController::class, 'login'])->middleware('throttle:admin-login')->name('login');

    Route::middleware(['auth:sanctum', 'throttle:admin-api'])->group(function () {
        Route::post('logout', [AuthController::class, 'logout'])->name('logout');
        Route::get('me', [AuthController::class, 'me'])->name('me');

        // Admins and editors.
        Route::middleware('can:manage-catalog')->group(function () {
            Route::get('dashboard', DashboardController::class)->name('dashboard');

            Route::apiResource('categories', CategoryController::class);
            Route::apiResource('brands', BrandController::class);
            Route::apiResource('products', ProductController::class);

            Route::post('media/signature', [MediaController::class, 'signature'])->name('media.signature');
            Route::apiResource('media', MediaController::class)->parameters(['media' => 'media']);

            Route::get('articles/{article}/preview', [ArticleController::class, 'preview'])->name('articles.preview');
            Route::apiResource('articles', ArticleController::class);
            Route::apiResource('collections', CollectionController::class);
            Route::apiResource('tags', TagController::class);

            Route::get('analytics', AnalyticsController::class)->name('analytics');
        });

        // Admins only: site-wide settings and visitors' messages.
        Route::middleware('can:manage-site')->group(function () {
            Route::get('settings', [SettingsController::class, 'show'])->name('settings.show');
            Route::put('settings', [SettingsController::class, 'update'])->name('settings.update');
            Route::apiResource('contact-messages', ContactMessageController::class)->except('store');
        });

        // Admins only: where outbound money flows.
        Route::middleware('can:manage-affiliates')->group(function () {
            Route::apiResource('merchants', MerchantController::class);
            Route::apiResource('affiliate-programs', AffiliateProgramController::class);
            Route::apiResource('products.affiliate-links', AffiliateLinkController::class)->shallow();
        });
    });
});
