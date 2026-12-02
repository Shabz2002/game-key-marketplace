<?php

use App\Http\Controllers\Api\ProductController;
use App\Models\Platform;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\SearchController;
use App\Http\Controllers\Api\HomeController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/products', [ProductController::class, 'index']);
Route::get('/search', [SearchController::class, 'index']);
Route::get('/home/banners', [HomeController::class, 'banners']);
Route::get('/home/best-sellers', [HomeController::class, 'bestSellers']);
Route::get('/home/deals', [HomeController::class, 'deals']);
Route::get('/products/{slug}', [ProductController::class, 'show']);

Route::get('/platforms', fn () => Platform::orderBy('id')->get(['id', 'name', 'slug']));