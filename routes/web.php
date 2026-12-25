<?php

use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Admin\AdminFeatureController;
use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\CatalogController;
use App\Http\Controllers\InquiryController;
use App\Http\Controllers\PortalAuthController;
use App\Http\Middleware\EnsureAdmin;
use Illuminate\Support\Facades\Route;

// Public Customer Portal
Route::get('/', [CatalogController::class, 'home'])->name('home');
Route::get('/catalog', [CatalogController::class, 'catalog'])->name('catalog');
Route::get('/items/{slug}', [CatalogController::class, 'show'])->name('items.show');
Route::get('/syarat-sewa', [CatalogController::class, 'terms'])->name('terms');
Route::get('/kontak-admin', [CatalogController::class, 'contact'])->name('contact');

// Customer Portal Auth
Route::prefix('portal')->name('portal.')->group(function () {
    Route::get('/login', [PortalAuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [PortalAuthController::class, 'login'])->middleware('throttle:5,1')->name('login.attempt');
    Route::get('/register', [PortalAuthController::class, 'showRegister'])->name('register');
    Route::post('/register', [PortalAuthController::class, 'register'])->middleware('throttle:5,1')->name('register.store');
    Route::get('/forgot-password', [PortalAuthController::class, 'showForgotPassword'])->name('password.request');
    Route::post('/forgot-password', [PortalAuthController::class, 'sendResetLink'])->middleware('throttle:5,1')->name('password.email');
    Route::post('/reset-password', [PortalAuthController::class, 'resetPassword'])->middleware('throttle:5,1')->name('password.update');
    Route::post('/logout', [PortalAuthController::class, 'logout'])->name('logout');
});

// Named 'password.reset' so Laravel's built-in ResetPassword notification resolves to the portal UI.
Route::get('/portal/reset-password/{token}', [PortalAuthController::class, 'showResetPassword'])->name('password.reset');

// Cart & WhatsApp Checkout
Route::get('/checkout', [InquiryController::class, 'checkout'])->name('checkout');
Route::post('/inquiries', [InquiryController::class, 'store'])->middleware('throttle:10,1')->name('inquiries.store');

// Admin Auth
Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1')->name('login.attempt');
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

// Protected Admin Panel
Route::middleware(['auth', EnsureAdmin::class])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [AdminController::class, 'dashboard'])->name('dashboard');
    Route::get('/inquiries', [AdminController::class, 'inquiries'])->name('inquiries');
    Route::get('/settings', [AdminController::class, 'settings'])->name('settings');

    // Items & Gallery
    Route::post('/items', [AdminController::class, 'storeItem'])->name('items.store');
    Route::post('/items/{item}', [AdminController::class, 'updateItem'])->name('items.update');
    Route::patch('/items/{item}/toggle', [AdminController::class, 'toggleAvailability'])->name('items.toggle');
    Route::delete('/items/{item}', [AdminController::class, 'destroyItem'])->name('items.destroy');
    Route::delete('/item-images/{itemImage}', [AdminController::class, 'destroyItemImage'])->name('item-images.destroy');

    // Categories
    Route::post('/categories', [AdminController::class, 'storeCategory'])->name('categories.store');
    Route::patch('/categories/{category}', [AdminController::class, 'updateCategory'])->name('categories.update');
    Route::delete('/categories/{category}', [AdminController::class, 'destroyCategory'])->name('categories.destroy');

    // Inquiries & Invoice
    Route::patch('/inquiries/{inquiry}/status', [AdminController::class, 'updateInquiryStatus'])->name('inquiries.status');
    Route::get('/inquiries/{inquiry}/invoice', [AdminFeatureController::class, 'invoice'])->name('inquiries.invoice');
    Route::patch('/inquiries/{inquiry}/invoice', [AdminFeatureController::class, 'updateInvoice'])->name('inquiries.invoice.update');

    // Promotions
    Route::get('/promotions', [AdminFeatureController::class, 'promotions'])->name('promotions');
    Route::post('/promotions', [AdminFeatureController::class, 'storePromotion'])->name('promotions.store');
    Route::post('/promotions/{promotion}', [AdminFeatureController::class, 'updatePromotion'])->name('promotions.update');
    Route::patch('/promotions/{promotion}/toggle', [AdminFeatureController::class, 'togglePromotion'])->name('promotions.toggle');
    Route::delete('/promotions/{promotion}', [AdminFeatureController::class, 'destroyPromotion'])->name('promotions.destroy');

    // Analytics & Calendar
    Route::get('/analytics', [AdminFeatureController::class, 'analytics'])->name('analytics');
    Route::get('/calendar', [AdminFeatureController::class, 'calendar'])->name('calendar');
    Route::post('/schedules', [AdminFeatureController::class, 'storeSchedule'])->name('schedules.store');
    Route::patch('/schedules/{schedule}', [AdminFeatureController::class, 'updateSchedule'])->name('schedules.update');
    Route::delete('/schedules/{schedule}', [AdminFeatureController::class, 'destroySchedule'])->name('schedules.destroy');

    Route::post('/settings', [AdminController::class, 'updateSettings'])->name('settings.update');
});
