<?php

use Illuminate\Support\Facades\Route;

/*
| API entry point. Every version lives in its own folder under routes/api/.
| All routes here are automatically prefixed with /api (see bootstrap/app.php).
*/

Route::prefix('v1')->name('api.v1.')->group(function () {
    require __DIR__.'/api/v1/public.php';
    // Admin routes (routes/api/v1/admin.php) are added in Phase 3.
});
