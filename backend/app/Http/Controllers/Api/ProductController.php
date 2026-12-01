<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $request->validate([
            'min' => 'nullable|numeric|min:0',
            'max' => 'nullable|numeric|min:0',
            'sort' => 'nullable|in:newest,price_asc,price_desc,name',
        ]);

        // These rules decide which offers count: active, right region, right price.
        $offerFilter = function ($q) use ($request) {
            $q->where('is_active', true);

            if ($request->filled('region')) {
                $q->where('region', $request->region);
            }
            if ($request->filled('min')) {
                $q->where('price', '>=', $request->min);
            }
            if ($request->filled('max')) {
                $q->where('price', '<=', $request->max);
            }
        };

        $query = Product::query()
            ->with('platform:id,name,slug')
            ->whereHas('offers', $offerFilter)
            ->withMin(['offers as lowest_price' => $offerFilter], 'price')
            ->withCount(['offers as offers_count' => $offerFilter]);

        if ($request->filled('platform')) {
            $query->whereHas('platform', fn ($q) => $q->where('slug', $request->platform));
        }

        if ($request->filled('q')) {
            $query->where('name', 'ilike', '%' . $request->q . '%');
        }

        match ($request->input('sort', 'newest')) {
            'price_asc' => $query->orderBy('lowest_price'),
            'price_desc' => $query->orderByDesc('lowest_price'),
            'name' => $query->orderBy('name'),
            default => $query->orderByDesc('release_date'),
        };
        $query->orderBy('id');

        return $query->paginate(12)->withQueryString();
    }
}