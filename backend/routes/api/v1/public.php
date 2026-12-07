<?php

use App\Http\Controllers\Api\V1\Public\HealthController;
use Illuminate\Support\Facades\Route;

/*
| Public API v1 — no authentication. Must never expose unpublished content.
*/

Route::get('health', HealthController::class)->name('health');
