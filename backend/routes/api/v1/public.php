<?php

use App\Http\Controllers\Api\V1\Public\ArticleController;
use App\Http\Controllers\Api\V1\Public\BrandController;
use App\Http\Controllers\Api\V1\Public\CategoryController;
use App\Http\Controllers\Api\V1\Public\CollectionController;
use App\Http\Controllers\Api\V1\Public\HealthController;
use App\Http\Controllers\Api\V1\Public\HomeController;
use App\Http\Controllers\Api\V1\Public\ProductController;
use Illuminate\Support\Facades\Route;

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

    Route::get('articles', [ArticleController::class, 'index'])->name('articles.index');
    Route::get('articles/{slug}', [ArticleController::class, 'show'])->name('articles.show');

    Route::get('collections', [CollectionController::class, 'index'])->name('collections.index');
    Route::get('collections/{slug}', [CollectionController::class, 'show'])->name('collections.show');
});
