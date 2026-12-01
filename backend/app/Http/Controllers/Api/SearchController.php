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

        // Split into words (max 5, ignore 1-letter words)
        $words = array_slice(
            array_values(array_filter(preg_split('/\s+/', $term), fn ($w) => strlen($w) >= 2)),
            0,
            5
        );
        if (empty($words)) {
            $words = [$term];
        }

        // Several words: each word can be a looser match, because all words must match
        $threshold = count($words) > 1 ? 0.25 : 0.4;

        $activeOffers = fn ($q) => $q->where('is_active', true);

        $products = Product::query()
            ->with('platform:id,name,slug')
            ->whereHas('offers', $activeOffers)
            ->withMin(['offers as lowest_price' => $activeOffers], 'price')
            ->where(function ($w) use ($like, $words, $threshold) {
                // Option 1: the whole text is inside the name (partial name)
                $w->where('name', 'ilike', $like)
                    // Option 2: every word matches the name, with typos allowed
                    ->orWhere(function ($all) use ($words, $threshold) {
                        foreach ($words as $word) {
                            $all->whereRaw(
                                '(name ilike ? or word_similarity(?, name) > ?)',
                                ['%' . addcslashes($word, '%_\\') . '%', $word, $threshold]
                            );
                        }
                    });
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