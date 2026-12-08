<?php

use App\Http\Controllers\Api\BundleController;
use Illuminate\Support\Facades\Route;

Route::get('/bundle/catalog', [BundleController::class, 'index'])
    ->name('bundle.catalog');