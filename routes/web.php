<?php

use App\Http\Controllers\Admin\AdminController;
use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\CatalogController;
use App\Http\Controllers\InquiryController;
use Illuminate\Support\Facades\Route;

// Public Customer Portal
Route::get('/', [CatalogController::class, 'home'])->name('home');
Route::get('/catalog', [CatalogController::class, 'catalog'])->name('catalog');
Route::get('/items/{slug}', [CatalogController::class, 'show'])->name('items.show');
Route::get('/syarat-sewa', [CatalogController::class, 'terms'])->name('terms');
Route::get('/kontak-admin', [CatalogController::class, 'contact'])->name('contact');

// Cart & WhatsApp Checkout
Route::get('/checkout', [InquiryController::class, 'checkout'])->name('checkout');
Route::post('/inquiries', [InquiryController::class, 'store'])->name('inquiries.store');

// Admin Auth
Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/login', [AuthController::class, 'login'])->name('login.attempt');
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

// Protected Admin Panel
Route::middleware('auth')->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [AdminController::class, 'dashboard'])->name('dashboard');
    Route::post('/items', [AdminController::class, 'storeItem'])->name('items.store');
    Route::post('/items/{item}', [AdminController::class, 'updateItem'])->name('items.update');
    Route::patch('/items/{item}/toggle', [AdminController::class, 'toggleAvailability'])->name('items.toggle');
    Route::delete('/items/{item}', [AdminController::class, 'destroyItem'])->name('items.destroy');
    Route::patch('/inquiries/{inquiry}/status', [AdminController::class, 'updateInquiryStatus'])->name('inquiries.status');
    Route::post('/settings', [AdminController::class, 'updateSettings'])->name('settings.update');
});
