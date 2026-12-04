<?php

use App\Http\Controllers\CategoryController;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    try {
        DB::connection()->getPdo();

        return response()->json([
            'ok' => true,
            'service' => 'backend-laravel',
            'php_version' => PHP_VERSION,
            'database' => 'connected',
        ]);
    } catch (\Throwable $e) {
        return response()->json([
            'ok' => false,
            'service' => 'backend-laravel',
            'error' => $e->getMessage(),
        ], 500);
    }
});

// Cualquier usuario autenticado (admin o empleado) puede consultar categorias
Route::middleware('jwt.auth')->group(function () {
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/categories/{category}', [CategoryController::class, 'show']);
});

// Solo el rol admin puede crear, editar o eliminar categorias
Route::middleware('jwt.auth:admin')->group(function () {
    Route::post('/categories', [CategoryController::class, 'store']);
    Route::put('/categories/{category}', [CategoryController::class, 'update']);
    Route::delete('/categories/{category}', [CategoryController::class, 'destroy']);
});
