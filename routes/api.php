<?php

use App\Http\Controllers\Api\CartografiaController;
use App\Http\Controllers\Api\DispositivoController;
use App\Http\Controllers\Api\MaterialController;
use App\Http\Controllers\Api\NarrativaController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::apiResource('narrativas', NarrativaController::class);
    Route::apiResource('cartografias', CartografiaController::class);
    Route::apiResource('dispositivos', DispositivoController::class);
    Route::apiResource('materials', MaterialController::class);
});
