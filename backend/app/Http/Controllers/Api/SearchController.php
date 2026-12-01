<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class SearchController extends Controller
{
    public function index(Request $request)
    {
        $request->validate([
            'q' => 'required|string|min:2|max:100',
        ]);

        $term = trim($request->q);
        // Escape characters that have a special meaning in LIKE searches
        $like = '%' . addcslashes($term, '%_\\') . '%';

        $activeOffers = fn ($q) => $q->where('is_active', true);

        $products = Product::query()
            ->with('platform:id,name,slug')
            ->whereHas('offers', $activeOffers)
            ->withMin(['offers as lowest_price' => $activeOffers], 'price')
            ->where(function ($w) use ($like, $term) {
                $w->where('name', 'ilike', $like)                       // partial name
                  ->orWhereRaw('word_similarity(?, name) > 0.4', [$term]); // typos
            })
            // Real partial matches first, then the closest spelling
            ->orderByRaw('(name ilike ?) desc, word_similarity(?, name) desc', [$like, $term])
            ->limit(20)
            ->get();

        return [
            'query' => $term,
            'count' => $products->count(),
            'results' => $products,
        ];
    }
}