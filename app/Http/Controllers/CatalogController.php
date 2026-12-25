<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Item;
use App\Models\Promotion;
use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CatalogController extends Controller
{
    public function home(): Response
    {
        $categories = Category::query()
            ->withCount(['items' => fn ($q) => $q->where('is_available', true)])
            ->orderBy('sort_order')
            ->get();

        $featuredItems = Item::query()
            ->with('category')
            ->where('is_available', true)
            ->orderByDesc('daily_price')
            ->take(8)
            ->get();

        return Inertia::render('Beranda', [
            'categories' => $categories,
            'featuredItems' => $featuredItems,
            'promotions' => Promotion::query()->activeFor('beranda')->get(),
            'totalUnits' => Item::query()->where('is_available', true)->sum('stock_qty'),
            'businessAddress' => Setting::getValue('business_address', 'Studio Alorent Camera'),
        ]);
    }

    public function catalog(Request $request): Response
    {
        $search = trim((string) $request->query('q', ''));
        $categorySlug = trim((string) $request->query('category', ''));
        $sort = trim((string) $request->query('sort', 'popular'));

        $categories = Category::query()
            ->withCount('items')
            ->orderBy('sort_order')
            ->get();

        $query = Item::query()->with('category');

        if ($search !== '') {
            $escaped = str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $search);
            $query->where(function ($q) use ($escaped) {
                $q->where('name', 'like', "%{$escaped}%")
                    ->orWhere('item_code', 'like', "%{$escaped}%")
                    ->orWhere('description', 'like', "%{$escaped}%");
            });
        }

        if ($categorySlug !== '' && $categorySlug !== 'semua') {
            $query->whereHas('category', fn ($q) => $q->where('slug', $categorySlug));
        }

        match ($sort) {
            'price_asc' => $query->orderBy('daily_price'),
            'price_desc' => $query->orderByDesc('daily_price'),
            'name_asc' => $query->orderBy('name'),
            default => $query->orderByDesc('is_available')->orderBy('id'),
        };

        // shortcut: unpaginated items array (<1000 rows); paginate when catalog exceeds ~500 items
        $items = $query->get();

        return Inertia::render('CatalogHome', [
            'categories' => $categories,
            'items' => $items,
            'promotions' => Promotion::query()->activeFor('catalog')->get(),
            'filters' => [
                'q' => $search,
                'category' => $categorySlug,
                'sort' => $sort,
            ],
        ]);
    }

    public function show(string $slug): Response
    {
        $item = Item::query()->with(['category', 'images'])->where('slug', $slug)->firstOrFail();

        $relatedItems = Item::query()
            ->with('category')
            ->where('category_id', $item->category_id)
            ->where('id', '!=', $item->id)
            ->take(4)
            ->get();

        return Inertia::render('ItemDetail', [
            'item' => $item,
            'relatedItems' => $relatedItems,
        ]);
    }

    public function terms(): Response
    {
        return Inertia::render('SyaratSewa');
    }

    public function contact(): Response
    {
        return Inertia::render('KontakAdmin');
    }
}
