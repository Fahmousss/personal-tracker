<?php

use App\Http\Controllers\HomeController;
use App\Http\Controllers\TransactionController;
use Illuminate\Support\Facades\Route;

// Main money tracker page — no auth required (personal use)
Route::get('/', [HomeController::class, 'index'])->name('home');

// Transaction CRUD — no auth required (personal use)
Route::post('/transactions', [TransactionController::class, 'store'])->name('transactions.store');
Route::put('/transactions/{transaction}', [TransactionController::class, 'update'])->name('transactions.update');
Route::delete('/transactions/{transaction}', [TransactionController::class, 'destroy'])->name('transactions.destroy');

// Category Allocations
Route::put('/categories/allocations', [App\Http\Controllers\CategoryAllocationController::class, 'update'])->name('categories.allocations.update');

// Category CRUD
Route::post('/categories', [App\Http\Controllers\CategoryController::class, 'store'])->name('categories.store');
Route::put('/categories/{category}', [App\Http\Controllers\CategoryController::class, 'update'])->name('categories.update');
Route::delete('/categories/{category}', [App\Http\Controllers\CategoryController::class, 'destroy'])->name('categories.destroy');



// Auth Routes (commented out — personal app, no login needed)
// Route::middleware('guest')->group(function () {
//     Route::get('register', [App\Http\Controllers\Auth\AuthController::class, 'createRegister'])->name('register');
//     Route::post('register', [App\Http\Controllers\Auth\AuthController::class, 'storeRegister']);
//
//     Route::get('login', [App\Http\Controllers\Auth\AuthController::class, 'create'])->name('login');
//     Route::post('login', [App\Http\Controllers\Auth\AuthController::class, 'store']);
//
//     Route::get('forgot-password', [App\Http\Controllers\Auth\PasswordResetController::class, 'create'])->name('password.request');
//     Route::post('forgot-password', [App\Http\Controllers\Auth\PasswordResetController::class, 'store'])->name('password.email');
//
//     Route::get('reset-password/{token}', [App\Http\Controllers\Auth\PasswordResetController::class, 'edit'])->name('password.reset');
//     Route::post('reset-password', [App\Http\Controllers\Auth\PasswordResetController::class, 'update'])->name('password.store');
// });

// Route::middleware('auth')->group(function () {
//     ...booking and dashboard routes commented out...
// });
