<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ContentController;
use Illuminate\Support\Facades\Route;

// Health / root API info
Route::get('/', fn () => response()->json([
    'app' => 'FlipPlay REST API',
    'version' => '1.0 (Modul 6)',
    'status' => 'running',
]));

// Autentikasi (Public)
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);

    // Protected auth routes
    Route::middleware('auth:api')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });
});

// Konten FlipPlay (Public read)
Route::get('/contents', [ContentController::class, 'index']);
Route::get('/contents/{content}', [ContentController::class, 'show']);

// Creator Studio (Protected: wajib JWT + role creator atau admin)
Route::middleware(['auth:api', 'role:creator,admin'])->group(function () {
    Route::get('/creator/contents', [ContentController::class, 'myContents']);
    Route::post('/contents', [ContentController::class, 'store']);
    Route::patch('/contents/{content}', [ContentController::class, 'update']);
    Route::delete('/contents/{content}', [ContentController::class, 'destroy']);
});
