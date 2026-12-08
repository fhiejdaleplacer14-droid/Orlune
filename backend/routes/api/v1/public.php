<?php

use App\Http\Controllers\Api\V1\Public\AffiliateClickController;
use App\Http\Controllers\Api\V1\Public\ArticleController;
use App\Http\Controllers\Api\V1\Public\BrandController;
use App\Http\Controllers\Api\V1\Public\CategoryController;
use App\Http\Controllers\Api\V1\Public\CollectionController;
use App\Http\Controllers\Api\V1\Public\ContactController;
use App\Http\Controllers\Api\V1\Public\HealthController;
use App\Http\Controllers\Api\V1\Public\HomeController;
use App\Http\Controllers\Api\V1\Public\PageViewController;
use App\Http\Controllers\Api\V1\Public\ProductController;
use App\Http\Controllers\Api\V1\Public\SettingsController;
use App\Http\Controllers\Api\V1\Public\SitemapController;
use Illuminate\Support\Facades\Route;
use Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful;

/*
| Public API v1: no authentication, read-only, rate limited.
| Every query must go through the published()/active() scopes: never expose unpublished content.
*/

Route::get('health', HealthController::class)->name('health');

Route::middleware('throttle:public-api')->group(function () {
    Route::get('home', HomeController::class)->name('home');

    Route::get('products', [ProductController::class, 'index'])->name('products.index');
    Route::get('products/{slug}', [ProductController::class, 'show'])->name('products.show');

    Route::get('categories', [CategoryController::class, 'index'])->name('categories.index');
    Route::get('categories/{slug}', [CategoryController::class, 'show'])->name('categories.show');

    Route::get('brands', [BrandController::class, 'index'])->name('brands.index');
    Route::get('brands/{slug}', [BrandController::class, 'show'])->name('brands.show');

    Route::get('settings', SettingsController::class)->name('settings');
    Route::get('sitemap', SitemapController::class)->name('sitemap');

    Route::get('articles', [ArticleController::class, 'index'])->name('articles.index');
    Route::get('articles/{slug}', [ArticleController::class, 'show'])->name('articles.show');

    Route::get('collections', [CollectionController::class, 'index'])->name('collections.index');
    Route::get('collections/{slug}', [CollectionController::class, 'show'])->name('collections.show');
});

/*
| The only public writes. All are anonymous and store no IP address. They run without Sanctum's
| stateful layer: no session or CSRF cookie is given to visitors (a beacon can't send a CSRF header,
| and no endpoint here acts for a signed-in user).
*/
Route::withoutMiddleware(EnsureFrontendRequestsAreStateful::class)->group(function () {
    Route::post('page-views', PageViewController::class)->middleware('throttle:page-views')->name('page-views.store');
    Route::post('affiliate-clicks', AffiliateClickController::class)->middleware('throttle:affiliate-clicks')->name('affiliate-clicks.store');
    Route::post('contact', ContactController::class)->middleware('throttle:contact')->name('contact.store');
});
