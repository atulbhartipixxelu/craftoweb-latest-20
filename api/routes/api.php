<?php

use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ContentController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\EnquiryController;

Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/forgot', [AuthController::class, 'forgot']);
Route::post('/auth/reset', [AuthController::class, 'reset']);
Route::get('/auth/me', [AuthController::class, 'me'])->middleware('auth:sanctum');
Route::put('/profile', [AuthController::class, 'updateProfile'])->middleware('auth:sanctum');

Route::get('/content', [ContentController::class, 'index']);
Route::post('/contact', [ContactController::class, 'store'])->middleware('throttle:15,15');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/posts', [ContentController::class, 'posts']);
    Route::get('/services', [ContentController::class, 'services']);
    Route::get('/testimonials', [ContentController::class, 'testimonials']);
    Route::post('/testimonials', [ContentController::class, 'storeTestimonial']);
    Route::put('/testimonials/{id}', [ContentController::class, 'updateTestimonial']);
    Route::delete('/testimonials/{id}', [ContentController::class, 'destroyTestimonial']);
    Route::get('/portfolio', [ContentController::class, 'portfolio']);
    Route::post('/portfolio', [ContentController::class, 'storePortfolio']);
    Route::put('/portfolio/{id}', [ContentController::class, 'updatePortfolio']);
    Route::delete('/portfolio/{id}', [ContentController::class, 'destroyPortfolio']);
    Route::get('/team', [ContentController::class, 'team']);
    Route::get('/users', [ContentController::class, 'users']);
    Route::post('/users', [ContentController::class, 'storeUser']);
    Route::put('/users/{id}', [ContentController::class, 'updateUser']);
    Route::delete('/users/{id}', [ContentController::class, 'destroyUser']);
    Route::get('/health', [ContentController::class, 'health']);

    Route::get('/settings/seo', [ContentController::class, 'seoSettings']);
    Route::put('/settings/seo', [ContentController::class, 'updateSeoSettings']);
    Route::get('/settings/contact', [ContentController::class, 'contactSettings']);
    Route::put('/settings/contact', [ContentController::class, 'updateContactSettings']);
    Route::get('/settings/social', [ContentController::class, 'socialSettings']);
    Route::put('/settings/social', [ContentController::class, 'updateSocialSettings']);
    Route::post('/upload', [ContentController::class, 'upload']);

    Route::get('/admin/enquiries', [EnquiryController::class, 'index']);
    Route::post('/admin/enquiries/{enquiry}/read', [EnquiryController::class, 'markRead']);
    Route::post('/admin/enquiries/{enquiry}/reply', [EnquiryController::class, 'reply'])->middleware('throttle:20,1');
    Route::post('/admin/enquiries/delete', [EnquiryController::class, 'destroyMany']);
});