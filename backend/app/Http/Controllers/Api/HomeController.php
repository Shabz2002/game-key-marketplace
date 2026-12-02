<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Banner;
use App\Models\Product;

class HomeController extends Controller
{
    public function banners()
    {
        return Banner::where('is_active', true)
            ->orderBy('sort_order')
            ->get();
    }

    public function bestSellers()
    {
        return $this->productsWithPrice()
            ->orderByDesc('sold_count')
            ->limit(8)
            ->get();
    }

    public function deals()
    {
        $products = $this->productsWithPrice()
            ->whereNotNull('list_price')
            ->get();

        // Discount = how much cheaper the best offer is than the normal price
        return $products
            ->map(function ($product) {
                $product->discount_percent = (int) round(
                    (1 - $product->lowest_price / $product->list_price) * 100
                );
                return $product;
            })
            ->filter(fn ($product) => $product->discount_percent > 0)
            ->sortByDesc('discount_percent')
            ->take(8)
            ->values();
    }

    // Products that have at least one active offer, with their lowest price
    private function productsWithPrice()
    {
        $activeOffers = fn ($q) => $q->where('is_active', true);

        return Product::query()
            ->with('platform:id,name,slug')
            ->whereHas('offers', $activeOffers)
            ->withMin(['offers as lowest_price' => $activeOffers], 'price');
    }
}