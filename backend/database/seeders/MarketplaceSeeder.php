<?php

namespace Database\Seeders;

use App\Models\GameKey;
use App\Models\Offer;
use App\Models\Platform;
use App\Models\Product;
use App\Models\Seller;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class MarketplaceSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Platforms
        $platforms = [];
        foreach (['PC', 'PlayStation', 'Xbox', 'Nintendo', 'Gift Cards'] as $name) {
            $platforms[$name] = Platform::create([
                'name' => $name,
                'slug' => Str::slug($name),
            ]);
        }

        // 2. Sellers (rating and sales_count are the "trust" signal)
        $sellerData = [
            ['KeyKing', 4.90, 15200],
            ['GameVault', 4.70, 8300],
            ['PixelDeals', 4.50, 5100],
            ['CodeHub', 4.20, 2400],
            ['NordKeys', 4.80, 9700],
            ['QuickPlay', 3.90, 900],
            ['BudgetGames', 4.00, 1800],
            ['TopUpZone', 4.60, 6200],
        ];
        $sellers = collect($sellerData)->map(fn ($s) => Seller::create([
            'name' => $s[0],
            'rating' => $s[1],
            'sales_count' => $s[2],
        ]));

        // 3. Products: [name, platform, base price]
        $games = [
            ['Cyberpunk 2077', 'PC', 29.99],
            ['The Witcher 3: Wild Hunt', 'PC', 9.99],
            ['Elden Ring', 'PC', 39.99],
            ["Baldur's Gate 3", 'PC', 44.99],
            ['Hades', 'PC', 12.99],
            ['Stardew Valley', 'PC', 9.99],
            ['Hollow Knight', 'PC', 7.99],
            ['Cities: Skylines', 'PC', 9.99],
            ['Red Dead Redemption 2', 'PC', 24.99],
            ['Grand Theft Auto V', 'PC', 14.99],
            ['Hogwarts Legacy', 'PC', 34.99],
            ['Counter Strike Prime Upgrade', 'PC', 14.99],

            ['God of War Ragnarok', 'PlayStation', 39.99],
            ['Marvel Spider-Man 2', 'PlayStation', 49.99],
            ['The Last of Us Part I', 'PlayStation', 34.99],
            ['Horizon Forbidden West', 'PlayStation', 24.99],
            ['EA Sports FC 25', 'PlayStation', 34.99],
            ['Gran Turismo 7', 'PlayStation', 29.99],
            ['Ghost of Tsushima', 'PlayStation', 29.99],
            ['Returnal', 'PlayStation', 24.99],

            ['Forza Horizon 5', 'Xbox', 24.99],
            ['Halo Infinite', 'Xbox', 19.99],
            ['Starfield', 'Xbox', 39.99],
            ['Gears 5', 'Xbox', 9.99],
            ['Sea of Thieves', 'Xbox', 14.99],
            ['Microsoft Flight Simulator', 'Xbox', 39.99],
            ['Xbox Game Pass Ultimate 3 Months', 'Xbox', 34.99],

            ['The Legend of Zelda: Tears of the Kingdom', 'Nintendo', 49.99],
            ['Mario Kart 8 Deluxe', 'Nintendo', 39.99],
            ['Super Mario Odyssey', 'Nintendo', 34.99],
            ['Animal Crossing: New Horizons', 'Nintendo', 39.99],
            ['Metroid Dread', 'Nintendo', 29.99],
            ['Pokemon Scarlet', 'Nintendo', 39.99],
            ['Kirby and the Forgotten Land', 'Nintendo', 34.99],

            ['Steam Gift Card 20 EUR', 'Gift Cards', 20.00],
            ['Steam Gift Card 50 EUR', 'Gift Cards', 50.00],
            ['PlayStation Store Gift Card 25 EUR', 'Gift Cards', 25.00],
            ['Xbox Gift Card 25 EUR', 'Gift Cards', 25.00],
            ['Nintendo eShop Gift Card 25 EUR', 'Gift Cards', 25.00],
            ['Google Play Gift Card 15 EUR', 'Gift Cards', 15.00],
        ];

        $regions = ['Global', 'Europe', 'North America'];

        foreach ($games as [$name, $platformName, $basePrice]) {
            $isGiftCard = $platformName === 'Gift Cards';

            $product = Product::create([
                'platform_id' => $platforms[$platformName]->id,
                'name' => $name,
                'slug' => Str::slug($name),
                'description' => "Digital key for {$name} ({$platformName}). The key is delivered on your order page right after payment.",
                'image_url' => 'https://placehold.co/400x500/3b1d8f/ffffff?text=' . urlencode($name),
                'release_date' => now()->subDays(rand(100, 2000))->toDateString(),
                'list_price' => $basePrice,
                'sold_count' => rand(50, 5000),
            ]);

            // 4. Offers: 3 to 5 different sellers per product
            foreach ($sellers->random(rand(3, 5)) as $seller) {
                $factor = $isGiftCard ? rand(95, 102) / 100 : rand(80, 100) / 100;

                $offer = Offer::create([
                    'product_id' => $product->id,
                    'seller_id' => $seller->id,
                    'price' => round($basePrice * $factor, 2),
                    'region' => $regions[array_rand($regions)],
                ]);

                // 5. Keys: 5 to 12 unsold keys per offer
                $keys = [];
                for ($i = 0; $i < rand(5, 12); $i++) {
                    $keys[] = [
                        'offer_id' => $offer->id,
                        'key_code' => strtoupper(Str::random(5) . '-' . Str::random(5) . '-' . Str::random(5)),
                        'is_sold' => false,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];
                }
                GameKey::insert($keys);
            }
        }
    }
}