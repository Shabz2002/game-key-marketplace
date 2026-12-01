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

    public function show(string $slug)
    {
        $product = Product::with('platform:id,name,slug')
            ->where('slug', $slug)
            ->firstOrFail();

        // Active offers that still have unsold keys, cheapest first
        $offers = $product->offers()
            ->where('is_active', true)
            ->with('seller:id,name,rating,sales_count')
            ->withCount(['keys as stock' => fn ($q) => $q->where('is_sold', false)])
            ->orderBy('price')
            ->get()
            ->filter(fn ($offer) => $offer->stock > 0)
            ->values();

        // Cheapest = first offer. Top rated = best seller rating, then most sales.
        $cheapestId = $offers->first()?->id;
        $topRatedId = $offers
            ->sort(fn ($a, $b) => [$b->seller->rating, $b->seller->sales_count]
                <=> [$a->seller->rating, $a->seller->sales_count])
            ->first()?->id;

        return [
            'id' => $product->id,
            'name' => $product->name,
            'slug' => $product->slug,
            'description' => $product->description,
            'image_url' => $product->image_url,
            'release_date' => $product->release_date,
            'platform' => $product->platform,
            'offers' => $offers->map(fn ($offer) => [
                'id' => $offer->id,
                'price' => $offer->price,
                'region' => $offer->region,
                'stock' => $offer->stock,
                'seller' => $offer->seller,
                'is_cheapest' => $offer->id === $cheapestId,
                'is_top_rated' => $offer->id === $topRatedId,
            ]),
        ];
    }
}