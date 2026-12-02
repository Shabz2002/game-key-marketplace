<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\GameKey;
use App\Models\Offer;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\Seller;
use App\Services\FakePaymentGateway;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CheckoutController extends Controller
{
    public function store(Request $request, FakePaymentGateway $gateway)
    {
        $data = $request->validate([
            'items' => 'required|array|min:1|max:10',
            'items.*.offer_id' => 'required|integer|distinct',
            'items.*.quantity' => 'required|integer|min:1|max:5',
            'card_number' => 'required|string|max:25',
            'card_expiry' => ['required', 'regex:/^(0[1-9]|1[0-2])\/\d{2}$/'],
            'card_cvc' => ['required', 'regex:/^\d{3,4}$/'],
        ]);

        $order = DB::transaction(function () use ($request, $data, $gateway) {
            $order = Order::create([
                'user_id' => $request->user()->id,
                'total' => 0,
                'status' => 'pending',
            ]);

            $total = 0;

            foreach ($data['items'] as $item) {
                $quantity = $item['quantity'];

                // We read the price from the database, not from the request
                $offer = Offer::with('product:id,name')
                    ->where('id', $item['offer_id'])
                    ->where('is_active', true)
                    ->first();

                if (! $offer) {
                    throw ValidationException::withMessages([
                        'items' => ['One of the offers is no longer available.'],
                    ]);
                }

                // Take unsold keys. Locked rows are skipped, so two buyers never get the same key.
                $keys = GameKey::where('offer_id', $offer->id)
                    ->where('is_sold', false)
                    ->orderBy('id')
                    ->limit($quantity)
                    ->lock('for update skip locked')
                    ->get();

                if ($keys->count() < $quantity) {
                    throw ValidationException::withMessages([
                        'items' => ["Not enough keys in stock for {$offer->product->name}."],
                    ]);
                }

                foreach ($keys as $key) {
                    $key->update(['is_sold' => true]);

                    OrderItem::create([
                        'order_id' => $order->id,
                        'offer_id' => $offer->id,
                        'game_key_id' => $key->id,
                        'price' => $offer->price,
                    ]);

                    $total += (float) $offer->price;
                }

                // These numbers keep "best sellers" and the seller trust signal alive
                Product::where('id', $offer->product_id)->increment('sold_count', $quantity);
                Seller::where('id', $offer->seller_id)->increment('sales_count', $quantity);
            }

            $total = round($total, 2);

            // If the payment fails, it throws an error and the whole transaction is rolled back
            $gateway->charge($data['card_number'], $total);

            $order->update(['total' => $total, 'status' => 'paid']);

            return $order;
        });

        return response()->json([
            'order_id' => $order->id,
            'total' => $order->total,
            'status' => $order->status,
        ], 201);
    }
}