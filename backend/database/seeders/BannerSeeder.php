<?php

namespace Database\Seeders;

use App\Models\Banner;
use Illuminate\Database\Seeder;

class BannerSeeder extends Seeder
{
    public function run(): void
    {
        $banners = [
            ['Game keys at the best price', 'Compare offers from trusted sellers', 'Purple', '/store?sort=price_asc'],
            ['PlayStation deals', 'Top PS5 games for less', 'Blue', '/store?platform=playstation'],
            ['Gift cards', 'Steam, Xbox, Nintendo and more', 'Green', '/store?platform=gift-cards'],
        ];

        $colors = ['Purple' => '3b1d8f', 'Blue' => '1d4f8f', 'Green' => '1d8f5a'];

        foreach ($banners as $i => [$title, $subtitle, $color, $link]) {
            Banner::create([
                'title' => $title,
                'subtitle' => $subtitle,
                'image_url' => 'https://placehold.co/1200x400/' . $colors[$color] . '/ffffff?text=' . urlencode($title),
                'link_url' => $link,
                'sort_order' => $i + 1,
            ]);
        }
    }
}