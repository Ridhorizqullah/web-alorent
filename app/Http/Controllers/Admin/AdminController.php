<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Item;
use App\Models\ItemImage;
use App\Models\RentalInquiry;
use App\Models\Setting;
use App\Services\WhatsAppMessageFormatter;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    public function dashboard(): Response
    {
        // shortcut: unpaginated items array (<1000 rows); paginate when catalog exceeds ~500 items
        return Inertia::render('Admin/Items', [
            'items' => Item::query()->with(['category', 'images'])->orderByDesc('id')->get(),
            'categories' => Category::query()->withCount('items')->orderBy('sort_order')->orderBy('id')->get(),
            'stats' => self::buildStats(),
        ]);
    }

    public function inquiries(Request $request): Response
    {
        $tab = (string) $request->query('tab', 'active');
        $month = (string) $request->query('month', 'all');

        $query = RentalInquiry::query()->with('items')->orderByDesc('id');

        if ($tab === 'active') {
            $query->whereIn('status', ['pending', 'contacted', 'confirmed']);
        } elseif ($tab === 'archive') {
            $query->whereIn('status', ['completed', 'cancelled']);
        }

        if ($month === '30d') {
            $query->where('created_at', '>=', now()->subDays(30)->startOfDay());
        } elseif (preg_match('/^\d{4}-\d{2}$/', $month)) {
            $start = \Carbon\Carbon::createFromFormat('Y-m', $month)->startOfMonth();
            $end = (clone $start)->endOfMonth();
            $query->whereBetween('created_at', [$start, $end]);
        }

        return Inertia::render('Admin/Inquiries', [
            'inquiries' => $query->take(150)->get(),
            'filters' => [
                'tab' => $tab,
                'month' => $month,
            ],
            'stats' => self::buildStats(),
        ]);
    }

    public function settings(): Response
    {
        return Inertia::render('Admin/Settings', [
            'stats' => self::buildStats(),
            'settings' => [
                'whatsapp_number' => Setting::getValue('whatsapp_number', '628139498943'),
                'business_name' => Setting::getValue('business_name', 'Alorent Camera & Equipment Rental'),
                'business_address' => Setting::getValue('business_address', 'Studio Alorent Camera'),
            ],
        ]);
    }

    public static function buildStats(): array
    {
        $totalItems = Item::query()->count();
        $availableItems = Item::query()->where('is_available', true)->count();

        $inquiryCounts = RentalInquiry::query()
            ->select('status', DB::raw('COUNT(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status');

        $activeInquiries = (int) ($inquiryCounts['pending'] ?? 0)
            + (int) ($inquiryCounts['contacted'] ?? 0)
            + (int) ($inquiryCounts['confirmed'] ?? 0);

        $today = now()->toDateString();
        $activeRentalsToday = RentalInquiry::query()
            ->where('status', 'confirmed')
            ->whereNotNull('start_date')
            ->where('start_date', '<=', $today)
            ->get(['start_date', 'duration_days'])
            ->filter(fn (RentalInquiry $inq) => $inq->start_date->copy()->addDays(max(1, (int) $inq->duration_days) - 1)->toDateString() >= $today)
            ->count()
            + \App\Models\RentalSchedule::query()
                ->whereIn('status', ['confirmed', 'ongoing'])
                ->where('start_date', '<=', $today)
                ->where('end_date', '>=', $today)
                ->count();

        return [
            'total_items' => $totalItems,
            'available_items' => $availableItems,
            'rented_items' => $totalItems - $availableItems,
            'active_rentals_today' => $activeRentalsToday,
            'active_inquiries' => $activeInquiries,
            'pending_inquiries' => (int) ($inquiryCounts['pending'] ?? 0),
            'cancelled_inquiries' => (int) ($inquiryCounts['cancelled'] ?? 0),
            'total_inquiries' => (int) $inquiryCounts->sum(),
        ];
    }

    public function storeItem(Request $request): RedirectResponse
    {
        $data = $this->validateItem($request);
        $imagePath = $this->storeItemImage($request, $data['name']);

        $baseSlug = Str::slug($data['name']) ?: 'item';
        $slug = $baseSlug;
        $i = 2;
        while (Item::query()->where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$i}";
            $i++;
        }

        $payload = [
            'category_id' => $data['category_id'],
            'item_code' => $data['item_code'] ?? null,
            'name' => $data['name'],
            'slug' => $slug,
            'unit' => $data['unit'],
            'daily_price' => $data['daily_price'],
            'stock_qty' => $data['stock_qty'],
            'description' => $data['description'] ?? null,
            'specifications' => $data['specifications'] ?? null,
            'is_available' => $data['is_available'] ?? true,
            'is_new' => $data['is_new'] ?? false,
            'discount_percent' => $data['discount_percent'] ?? null,
            'image_path' => $imagePath,
        ];

        try {
            $item = Item::query()->create($payload);
        } catch (UniqueConstraintViolationException) {
            $payload['slug'] = "{$baseSlug}-".Str::lower(Str::random(4));
            $item = Item::query()->create($payload);
        }

        $this->storeGalleryImages($request, $item);

        return back()->with('success', 'Alat baru berhasil ditambahkan.');
    }

    public function updateItem(Request $request, Item $item): RedirectResponse
    {
        $data = $this->validateItem($request);

        if ($request->hasFile('image')) {
            $data['image_path'] = $this->storeItemImage($request, $data['name'], $item->image_path);
        }

        unset($data['image'], $data['gallery_images']);
        $item->update($data);
        $this->storeGalleryImages($request, $item);

        return back()->with('success', 'Data alat berhasil diperbarui.');
    }

    public function destroyItemImage(ItemImage $itemImage): RedirectResponse
    {
        self::deletePublicFile($itemImage->image_path, 'equipment');
        $itemImage->delete();

        return back()->with('success', 'Foto galeri deskripsi dihapus.');
    }

    public function storeCategory(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:999'],
        ]);

        $baseSlug = Str::slug($data['name']) ?: 'kategori';
        $slug = $baseSlug;
        $i = 2;
        while (Category::query()->where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$i}";
            $i++;
        }

        Category::query()->create([
            'name' => trim($data['name']),
            'slug' => $slug,
            'sort_order' => (int) ($data['sort_order'] ?? (Category::query()->max('sort_order') + 1)),
        ]);

        return back()->with('success', 'Kategori baru berhasil ditambahkan.');
    }

    public function updateCategory(Request $request, Category $category): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:999'],
        ]);

        $category->update([
            'name' => trim($data['name']),
            'sort_order' => (int) ($data['sort_order'] ?? $category->sort_order),
        ]);

        return back()->with('success', 'Kategori berhasil diperbarui.');
    }

    public function destroyCategory(Category $category): RedirectResponse
    {
        if ($category->items()->exists()) {
            return back()->withErrors(['category' => 'Kategori tidak dapat dihapus karena masih memiliki alat.']);
        }

        $category->delete();

        return back()->with('success', 'Kategori berhasil dihapus.');
    }

    public function toggleAvailability(Item $item): RedirectResponse
    {
        $item->update(['is_available' => ! $item->is_available]);

        return back()->with('success', 'Status ketersediaan diperbarui.');
    }

    public function destroyItem(Item $item): RedirectResponse
    {
        $item->loadMissing('images');
        foreach ($item->images as $img) {
            self::deletePublicFile($img->image_path, 'equipment');
        }
        self::deletePublicFile($item->image_path, 'equipment');
        $item->delete();

        return back()->with('success', 'Alat dihapus dari katalog.');
    }

    private function validateItem(Request $request): array
    {
        return $request->validate([
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'item_code' => ['nullable', 'string', 'max:50'],
            'name' => ['required', 'string', 'max:180'],
            'unit' => ['required', 'string', 'max:24'],
            'daily_price' => ['required', 'integer', 'min:1000'],
            'stock_qty' => ['required', 'integer', 'min:1'],
            'description' => ['nullable', 'string'],
            'specifications' => ['nullable', 'string'],
            'is_available' => ['boolean'],
            'is_new' => ['boolean'],
            'discount_percent' => ['nullable', 'integer', 'min:0', 'max:90'],
            'image' => ['nullable', 'image', 'max:4096'],
            'gallery_images' => ['nullable', 'array', 'max:10'],
            'gallery_images.*' => ['image', 'max:4096'],
        ]);
    }

    private function storeGalleryImages(Request $request, Item $item): void
    {
        if (! $request->hasFile('gallery_images')) {
            return;
        }

        $nextOrder = (int) $item->images()->max('sort_order');
        foreach ($request->file('gallery_images') as $file) {
            $nextOrder++;
            $item->images()->create([
                'image_path' => self::storeUploadedFile($file, 'equipment', 'gal'),
                'sort_order' => $nextOrder,
            ]);
        }
    }

    private function storeItemImage(Request $request, string $name, ?string $previousPath = null): ?string
    {
        if (! $request->hasFile('image')) {
            return null;
        }

        return self::storeUploadedFile($request->file('image'), 'equipment', Str::slug($name) ?: 'item', $previousPath);
    }

    public static function storeUploadedFile(
        UploadedFile $file,
        string $subDir,
        string $suffix = '',
        ?string $previousPath = null
    ): string {
        $tail = $suffix !== '' ? "_{$suffix}" : '';
        $filename = time().'_'.Str::lower(Str::random(8)).$tail.'.'.$file->extension();
        $file->move(public_path("images/{$subDir}"), $filename);
        self::deletePublicFile($previousPath, $subDir);

        return "/images/{$subDir}/{$filename}";
    }

    public static function deletePublicFile(?string $publicPath, string $subDir): void
    {
        if (! $publicPath || ! str_starts_with($publicPath, "/images/{$subDir}/")) {
            return;
        }

        $fullPath = public_path(ltrim($publicPath, '/'));
        if (is_file($fullPath)) {
            @unlink($fullPath);
        }
    }

    public function updateInquiryStatus(Request $request, RentalInquiry $inquiry): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', 'in:pending,contacted,confirmed,completed,cancelled'],
        ]);

        $errorMessage = DB::transaction(function () use ($data, $inquiry) {
            if ($data['status'] === 'confirmed' && $inquiry->status !== 'confirmed' && $inquiry->start_date) {
                $inquiry->loadMissing('items');
                $itemIds = $inquiry->items->pluck('item_id')->filter()->unique()->values();
                $lockedItems = Item::query()->whereIn('id', $itemIds)->lockForUpdate()->get()->keyBy('id');

                $start = $inquiry->start_date->toDateString();
                $end = $inquiry->start_date->copy()->addDays(max(1, (int) $inquiry->duration_days) - 1)->toDateString();

                $overlapping = RentalInquiry::query()
                    ->with('items')
                    ->where('id', '!=', $inquiry->id)
                    ->where('status', 'confirmed')
                    ->whereNotNull('start_date')
                    ->where('start_date', '<=', $end)
                    ->get()
                    ->filter(fn (RentalInquiry $other) => $other->start_date->copy()->addDays(max(1, (int) $other->duration_days) - 1)->toDateString() >= $start);

                foreach ($inquiry->items as $line) {
                    $item = $lockedItems->get($line->item_id);
                    if (! $item) {
                        continue;
                    }
                    $usedQty = $overlapping->sum(fn (RentalInquiry $other) => $other->items->where('item_id', $line->item_id)->sum('quantity'));
                    if ($usedQty + $line->quantity > $item->stock_qty) {
                        return "Stok '{$item->name}' tidak cukup pada {$start}–{$end} (terpakai {$usedQty}/{$item->stock_qty}).";
                    }
                }
            }

            $inquiry->update(['status' => $data['status']]);

            return null;
        });

        if ($errorMessage) {
            return back()->withErrors(['status' => $errorMessage]);
        }

        return back()->with('success', "Status pesanan {$inquiry->inquiry_code} diperbarui.");
    }

    public function updateSettings(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'whatsapp_number' => ['required', 'string', 'min:8', 'max:25', 'regex:/(?:\D*\d){8,}/'],
            'business_name' => ['required', 'string', 'max:120'],
            'business_address' => ['nullable', 'string', 'max:255'],
        ]);

        Setting::setValue('whatsapp_number', WhatsAppMessageFormatter::normalizePhone($data['whatsapp_number']));
        Setting::setValue('business_name', $data['business_name']);
        Setting::setValue('business_address', $data['business_address'] ?? '');

        return back()->with('success', 'Pengaturan WhatsApp Business berhasil disimpan.');
    }
}
