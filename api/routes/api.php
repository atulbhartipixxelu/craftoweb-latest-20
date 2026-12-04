<?php

use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ContentController;

Route::post('/auth/login', [AuthController::class, 'login']);
Route::get('/auth/me', [AuthController::class, 'me'])->middleware('auth:sanctum');

Route::get('/content', [ContentController::class, 'index']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/posts', [ContentController::class, 'posts']);
    Route::get('/services', [ContentController::class, 'services']);
    Route::get('/testimonials', [ContentController::class, 'testimonials']);
    Route::get('/portfolio', [ContentController::class, 'portfolio']);
    Route::get('/users', [ContentController::class, 'users']);
    Route::get('/health', [ContentController::class, 'health']);

    Route::get('/settings/seo', [ContentController::class, 'seoSettings']);
    Route::put('/settings/seo', [ContentController::class, 'updateSeoSettings']);
    Route::get('/settings/contact', [ContentController::class, 'contactSettings']);
    Route::put('/settings/contact', [ContentController::class, 'updateContactSettings']);
    Route::post('/upload', [ContentController::class, 'upload']);
});