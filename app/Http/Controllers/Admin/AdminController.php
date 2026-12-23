<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Item;
use App\Models\RentalInquiry;
use App\Models\Setting;
use App\Services\WhatsAppMessageFormatter;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    public function dashboard(): Response
    {
        // shortcut: unpaginated items array (<1000 rows); paginate when catalog exceeds ~500 items
        return Inertia::render('Admin/Items', [
            'items' => Item::query()->with('category')->orderByDesc('id')->get(),
            'categories' => Category::query()->orderBy('sort_order')->get(),
            'stats' => $this->stats(),
        ]);
    }

    public function inquiries(): Response
    {
        return Inertia::render('Admin/Inquiries', [
            'inquiries' => RentalInquiry::query()->with('items')->orderByDesc('id')->take(100)->get(),
            'stats' => $this->stats(),
        ]);
    }

    public function settings(): Response
    {
        return Inertia::render('Admin/Settings', [
            'stats' => $this->stats(),
            'settings' => [
                'whatsapp_number' => Setting::getValue('whatsapp_number', '628139498943'),
                'business_name' => Setting::getValue('business_name', 'Alorent Camera & Equipment Rental'),
                'business_address' => Setting::getValue('business_address', 'Studio Alorent Camera'),
            ],
        ]);
    }

    private function stats(): array
    {
        $totalItems = Item::query()->count();
        $availableItems = Item::query()->where('is_available', true)->count();

        return [
            'total_items' => $totalItems,
            'available_items' => $availableItems,
            'rented_items' => $totalItems - $availableItems,
            'total_inquiries' => RentalInquiry::query()->count(),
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
            'image_path' => $imagePath,
        ];

        try {
            Item::query()->create($payload);
        } catch (UniqueConstraintViolationException) {
            $payload['slug'] = "{$baseSlug}-".Str::lower(Str::random(4));
            Item::query()->create($payload);
        }

        return back()->with('success', 'Alat baru berhasil ditambahkan.');
    }

    public function updateItem(Request $request, Item $item): RedirectResponse
    {
        $data = $this->validateItem($request);

        if ($request->hasFile('image')) {
            $data['image_path'] = $this->storeItemImage($request, $data['name'], $item->image_path);
        }

        unset($data['image']);
        $item->update($data);

        return back()->with('success', 'Data alat berhasil diperbarui.');
    }

    public function toggleAvailability(Item $item): RedirectResponse
    {
        $item->update(['is_available' => ! $item->is_available]);

        return back()->with('success', 'Status ketersediaan diperbarui.');
    }

    public function destroyItem(Item $item): RedirectResponse
    {
        $this->deleteLocalEquipmentImage($item->image_path);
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
            'image' => ['nullable', 'image', 'max:4096'],
        ]);
    }

    private function storeItemImage(Request $request, string $name, ?string $previousPath = null): ?string
    {
        if (! $request->hasFile('image')) {
            return null;
        }

        $file = $request->file('image');
        $slug = Str::slug($name) ?: 'item';
        $filename = time().'_'.Str::lower(Str::random(8)).'_'.$slug.'.'.$file->extension();
        $file->move(public_path('images/equipment'), $filename);
        $this->deleteLocalEquipmentImage($previousPath);

        return '/images/equipment/'.$filename;
    }

    private function deleteLocalEquipmentImage(?string $imagePath): void
    {
        if (! $imagePath || ! str_starts_with($imagePath, '/images/equipment/')) {
            return;
        }

        $fullPath = public_path(ltrim($imagePath, '/'));
        if (is_file($fullPath)) {
            @unlink($fullPath);
        }
    }

    public function updateInquiryStatus(Request $request, RentalInquiry $inquiry): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', 'in:pending,contacted,confirmed,completed,cancelled'],
        ]);

        $inquiry->update(['status' => $data['status']]);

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
