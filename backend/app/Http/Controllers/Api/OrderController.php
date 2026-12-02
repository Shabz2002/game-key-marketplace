<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    // Order history: no keys here, only a summary
    public function index(Request $request)
    {
        return $request->user()->orders()
            ->withCount('items')
            ->latest()
            ->get(['id', 'total', 'status', 'created_at']);
    }

    // One order, with the keys the buyer bought
    public function show(Request $request, int $id)
    {
        // Searching only inside this user's orders: other people's orders give a 404
        $order = $request->user()->orders()
            ->with([
                'items.offer.product:id,name,slug,image_url',
                'items.offer.seller:id,name',
                'items.gameKey:id,key_code',
            ])
            ->findOrFail($id);

        return [
            'id' => $order->id,
            'total' => $order->total,
            'status' => $order->status,
            'created_at' => $order->created_at,
            'items' => $order->items->map(fn ($item) => [
                'product_name' => $item->offer->product->name,
                'product_slug' => $item->offer->product->slug,
                'image_url' => $item->offer->product->image_url,
                'seller' => $item->offer->seller->name,
                'price' => $item->price,
                'key' => $item->gameKey->key_code,
            ]),
        ];
    }
}