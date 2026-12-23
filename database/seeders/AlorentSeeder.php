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

        // Additional equipment from uploaded Equipment List folder not yet in Excel
        $extraEquipment = [
            ['name' => 'Nikon ZR Cinema Camera 6K (Body Only)', 'category' => 'Kamera', 'price' => 450000, 'unit' => 'Pcs', 'file' => 'Nikon ZR Cinema Camera 6K (Body Only).jpg'],
            ['name' => 'Sony ZV-E10 II (Body Only)', 'category' => 'Kamera', 'price' => 185000, 'unit' => 'Pcs', 'file' => 'ZV-E10 II.jpg'],
            ['name' => 'Sony FE 24-240mm F3.5-6.3 OSS', 'category' => 'Lensa', 'price' => 95000, 'unit' => 'Pcs', 'file' => '24-240.avif'],
            ['name' => 'Canon FD 24mm f/2.8 S.S.C. (1973)', 'category' => 'Lensa', 'price' => 65000, 'unit' => 'Pcs', 'file' => 'Canon FD 24mm f_2.8 S.S.C. (1973).jpg'],
            ['name' => 'Canon FD 50mm f/1.4 S.S.C.', 'category' => 'Lensa', 'price' => 65000, 'unit' => 'Pcs', 'file' => 'Canon FD 50mm f_1.4  S.S.C..jpg'],
            ['name' => 'DJI Mini 2 SE', 'category' => 'Drone', 'price' => 225000, 'unit' => 'Set', 'file' => 'DJI Mini 2 SE.jpeg'],
            ['name' => 'DJI Mic Mini 2 (2 TX 1 RX)', 'category' => 'Audio', 'price' => 95000, 'unit' => 'Set', 'file' => 'DJI Mic Mini 2 (2 TX 1 RX).png'],
            ['name' => 'DJI RS 4 Mini Combo', 'category' => 'Rig & Stabilizer', 'price' => 200000, 'unit' => 'Set', 'file' => 'DJI RS 4 Mini Combo.jpg'],
            ['name' => 'Monitor Feelworld LUT6S 6 Inch', 'category' => 'Camera Support', 'price' => 110000, 'unit' => 'Pcs', 'file' => 'Monitor Feelword Lut 6S.jpg'],
            ['name' => 'Tripod Manfrotto 290 + Ballhead', 'category' => 'Tripod', 'price' => 75000, 'unit' => 'Pcs', 'file' => 'Tripod Manfrotto 290 + Ballhead.jpeg'],
            ['name' => 'SmallRig HawkLock Cage Kit for Sony A6700', 'category' => 'Camera Support', 'price' => 45000, 'unit' => 'Set', 'file' => 'New_ SMALLRIG Hawklock Cage Kit for Sony A6700.jpeg'],
            ['name' => 'Oaktree C-3 Cooler for Camera', 'category' => 'Camera Support', 'price' => 35000, 'unit' => 'Pcs', 'file' => 'New_ Oaktree C-3 Cooler for Camera.jpeg'],
            ['name' => 'Megadap Z-Mount to E-Mount Adapter', 'category' => 'Camera Support', 'price' => 50000, 'unit' => 'Pcs', 'file' => 'Megadap Z - Mount to E - Mount.avif'],
            ['name' => 'K&F Concept C-Series ND2-ND2000 Lens Filter', 'category' => 'Camera Support', 'price' => 25000, 'unit' => 'Pcs', 'file' => 'K&F Concept C-Series ND2-ND2000 Lens Filter.jpeg'],
            ['name' => 'Step Up Ring 37mm - 82mm', 'category' => 'Camera Support', 'price' => 10000, 'unit' => 'Pcs', 'file' => 'Step Up Ring 37mm - 82mm.jpeg'],
            ['name' => 'Novachips CFExpress Type-B 512GB', 'category' => 'Memory Card', 'price' => 150000, 'unit' => 'Pcs', 'file' => 'Novachips CFExpress Type - B 512gb .avif'],
            ['name' => 'Novachips CFExpress Type-B Card Reader', 'category' => 'Memory Card', 'price' => 35000, 'unit' => 'Pcs', 'file' => 'Novachips CFExpress Type - B reader .avif'],
            ['name' => 'Lexar Professional 1667x SDXC UHS-II V60 128GB', 'category' => 'Memory Card', 'price' => 75000, 'unit' => 'Pcs', 'file' => 'Lexar Professional 1667x SDXC UHS-II V60 128GB.jpg'],
            ['name' => 'Lexar Professional SDXC 800x PRO V30 32GB', 'category' => 'Memory Card', 'price' => 30000, 'unit' => 'Pcs', 'file' => 'Lexar Professional SDXC 800X PRO V30 32GB.webp'],
            ['name' => 'Nikon EN-EL15C Rechargeable Li-ion Battery', 'category' => 'Camera Support', 'price' => 25000, 'unit' => 'Pcs', 'file' => 'Nikon EN-EL15C Rechargeable Li-ion Battery.png'],
            ['name' => 'K&F EN-EL15C Dual Slot USB-C Charger', 'category' => 'Camera Support', 'price' => 20000, 'unit' => 'Pcs', 'file' => 'K&F EN-EL15C charger dual slot USB_Type C.jpg'],
            ['name' => 'ENELOOP Battery (2 Battery Kit)', 'category' => 'Lighting Support', 'price' => 12000, 'unit' => 'Pack', 'file' => 'ENELOOP Battery (2 Battery Kit).jpg'],
            ['name' => 'CABLETIME HDMI to HDMI Cable 1M', 'category' => 'Utilities', 'price' => 15000, 'unit' => 'Pcs', 'file' => 'New_ CABLETIME HDMI to HDMI Cable 1M.jpg'],
            ['name' => 'VENTION HDMI to HDMI Cable Ultra Thin 2M', 'category' => 'Utilities', 'price' => 20000, 'unit' => 'Pcs', 'file' => 'New_ VENTION HDMI to HDMI Cable Ultra Thin 2M.jpg'],
        ];

        foreach ($extraEquipment as $extra) {
            $baseSlug = Str::slug($extra['name']);
            if (Item::query()->where('slug', $baseSlug)->exists()) {
                continue;
            }
            $catName = $extra['category'];
            $category = Category::query()->firstOrCreate(
                ['slug' => Str::slug($catName)],
                ['name' => $catName, 'sort_order' => $categoryOrder[$catName] ?? 99]
            );
            $imgPath = file_exists(public_path('images/equipment/'.$extra['file']))
                ? '/images/equipment/'.rawurlencode($extra['file'])
                : null;

            Item::query()->create([
                'category_id' => $category->id,
                'item_code' => null,
                'name' => $extra['name'],
                'slug' => $baseSlug,
                'unit' => $extra['unit'],
                'description' => "{$extra['name']} tersedia untuk disewa di Alorent Camera & Equipment Rental.",
                'specifications' => null,
                'daily_price' => $extra['price'],
                'stock_qty' => 1,
                'is_available' => true,
                'image_path' => $imgPath,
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
            'clapper' => 'clapper',
            'zoom h8' => 'zoom h8',
            't mark' => 't mark 4 pcs kit',
            'lightstand' => 'lightstand matvel steel s28',
            'perleng' => 'perleng 30 meter',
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
