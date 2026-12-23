<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Item;
use App\Models\RentalInquiry;
use App\Models\Setting;
use App\Services\WhatsAppMessageFormatter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminController extends Controller
{
    public function dashboard(): Response
    {
        $items = Item::query()->with('category')->orderByDesc('id')->get();
        $categories = Category::query()->orderBy('sort_order')->get();
        $inquiries = RentalInquiry::query()->with('items')->orderByDesc('id')->take(50)->get();

        return Inertia::render('Admin/Dashboard', [
            'items' => $items,
            'categories' => $categories,
            'inquiries' => $inquiries,
            'stats' => [
                'total_items' => $items->count(),
                'available_items' => $items->where('is_available', true)->count(),
                'rented_items' => $items->where('is_available', false)->count(),
                'total_inquiries' => RentalInquiry::query()->count(),
            ],
            'settings' => [
                'whatsapp_number' => Setting::getValue('whatsapp_number', '628139498943'),
                'business_name' => Setting::getValue('business_name', 'Alorent Camera & Equipment Rental'),
                'business_address' => Setting::getValue('business_address', 'Studio Alorent Camera'),
            ],
        ]);
    }

    public function storeItem(Request $request): RedirectResponse
    {
        $data = $request->validate([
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

        $imagePath = null;
        if ($request->hasFile('image')) {
            $filename = time().'_'.Str::slug($data['name']).'.'.$request->file('image')->getClientOriginalExtension();
            $request->file('image')->move(public_path('images/equipment'), $filename);
            $imagePath = '/images/equipment/'.$filename;
        }

        $baseSlug = Str::slug($data['name']);
        $slug = $baseSlug;
        $i = 2;
        while (Item::query()->where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$i}";
            $i++;
        }

        Item::query()->create([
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
        ]);

        return back()->with('success', 'Alat baru berhasil ditambahkan.');
    }

    public function updateItem(Request $request, Item $item): RedirectResponse
    {
        $data = $request->validate([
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

        if ($request->hasFile('image')) {
            $filename = time().'_'.Str::slug($data['name']).'.'.$request->file('image')->getClientOriginalExtension();
            $request->file('image')->move(public_path('images/equipment'), $filename);
            $data['image_path'] = '/images/equipment/'.$filename;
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
        $item->delete();

        return back()->with('success', 'Alat dihapus dari katalog.');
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
            'whatsapp_number' => ['required', 'string', 'min:8', 'max:25'],
            'business_name' => ['required', 'string', 'max:120'],
            'business_address' => ['nullable', 'string', 'max:255'],
        ]);

        Setting::setValue('whatsapp_number', WhatsAppMessageFormatter::normalizePhone($data['whatsapp_number']));
        Setting::setValue('business_name', $data['business_name']);
        Setting::setValue('business_address', $data['business_address'] ?? '');

        return back()->with('success', 'Pengaturan WhatsApp Business berhasil disimpan.');
    }
}
