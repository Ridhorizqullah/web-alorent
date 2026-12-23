<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Item;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AlorentSeeder extends Seeder
{
    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => 'admin@alorent.store'],
            [
                'name' => 'Admin Alorent',
                'password' => Hash::make('alorent123'),
                'role' => 'admin',
                'is_verified' => true,
            ]
        );

        Setting::setValue('whatsapp_number', '628139498943');
        Setting::setValue('business_name', 'Alorent Camera & Equipment Rental');
        Setting::setValue('business_address', 'Studio Alorent Camera • Malang / Jakarta');

        $seedPath = base_path('docs/equipment_seed.json');
        if (! file_exists($seedPath)) {
            return;
        }

        $rows = json_decode(file_get_contents($seedPath), true) ?? [];
        $equipmentFiles = glob(public_path('images/equipment/*')) ?: [];
        $fileMap = [];
        foreach ($equipmentFiles as $file) {
            $basename = basename($file);
            $norm = $this->normalizeForMatch(pathinfo($basename, PATHINFO_FILENAME));
            $fileMap[$norm] = '/images/equipment/'.rawurlencode($basename);
        }

        $categoryOrder = [
            'Kamera' => 1,
            'Lensa' => 2,
            'Drone' => 3,
            'Lighting & Flash' => 4,
            'Lighting Support' => 5,
            'Rig & Stabilizer' => 6,
            'Audio' => 7,
            'Tripod' => 8,
            'Memory Card' => 9,
            'Camera Support' => 10,
            'Utilities' => 11,
        ];

        $seenKeys = [];
        foreach ($rows as $row) {
            $name = trim((string) ($row['name'] ?? ''));
            if ($name === '') {
                continue;
            }

            $code = trim((string) ($row['code'] ?? ''));
            $dedupKey = Str::lower($name).'|'.Str::lower($code);
            if (isset($seenKeys[$dedupKey])) {
                continue;
            }
            $seenKeys[$dedupKey] = true;

            $catName = trim((string) ($row['category'] ?? 'Utilities')) ?: 'Utilities';
            $category = Category::query()->firstOrCreate(
                ['slug' => Str::slug($catName)],
                [
                    'name' => $catName,
                    'sort_order' => $categoryOrder[$catName] ?? 99,
                ]
            );

            $unitRaw = trim((string) ($row['unit_raw'] ?? '1 Pcs'));
            $unit = 'Pcs';
            if (preg_match('/(Set|Pack|Pcs|Unit)/i', $unitRaw, $m)) {
                $unit = ucfirst(strtolower($m[1]));
            }

            $stockRaw = trim((string) ($row['stock_raw'] ?? '1 Pcs'));
            $stockQty = 1;
            if (preg_match('/(\d+)/', $stockRaw, $m)) {
                $stockQty = max(1, (int) $m[1]);
            }

            $price = (int) round((float) ($row['price_raw'] ?? 0));
            $baseSlug = Str::slug($name);
            $slug = $baseSlug;
            $suffix = 2;
            while (Item::query()->where('slug', $slug)->exists()) {
                $slug = "{$baseSlug}-{$suffix}";
                $suffix++;
            }

            $imagePath = $this->findBestImage($name, $fileMap);

            Item::query()->create([
                'category_id' => $category->id,
                'item_code' => $code !== '' ? $code : null,
                'name' => $name,
                'slug' => $slug,
                'unit' => $unit,
                'description' => trim((string) ($row['description'] ?? '')) ?: null,
                'specifications' => trim((string) ($row['specifications'] ?? '')) ?: null,
                'daily_price' => max(1000, $price),
                'stock_qty' => $stockQty,
                'is_available' => true,
                'image_path' => $imagePath,
            ]);
        }
    }

    private function normalizeForMatch(string $text): string
    {
        $text = strtolower($text);
        $text = preg_replace('/[^a-z0-9]+/', ' ', $text) ?? '';

        return trim($text);
    }

    private function findBestImage(string $itemName, array $fileMap): ?string
    {
        $aliases = [
            'a6700' => 'a6700',
            'a6500' => 'a6500',
            '18 105mm' => '18 105mm',
            '16 50mm' => '16 50mm',
            '24 240' => '24 240',
            'zv e10' => 'zv e10 ii',
            'np fz100' => 'npfz100',
            'npfz100' => 'npfz100',
            'np fw50' => 'np fw50',
        ];

        $normName = $this->normalizeForMatch($itemName);

        foreach ($aliases as $needle => $target) {
            if (str_contains($normName, $needle)) {
                foreach ($fileMap as $fileNorm => $path) {
                    if (str_contains($fileNorm, $target)) {
                        return $path;
                    }
                }
            }
        }

        $nameTokens = array_values(array_filter(
            explode(' ', $normName),
            fn (string $t) => strlen($t) >= 3 && ! in_array($t, ['for', 'sony', 'with', 'new', 'only', 'body', 'kit', 'pcs'], true)
        ));

        $bestPath = null;
        $bestScore = 0;

        foreach ($fileMap as $fileNorm => $path) {
            $score = 0;
            foreach ($nameTokens as $token) {
                if (str_contains($fileNorm, $token)) {
                    $score++;
                }
            }
            if ($score > $bestScore) {
                $bestScore = $score;
                $bestPath = $path;
            }
        }

        return $bestScore >= 2 ? $bestPath : null;
    }
}
