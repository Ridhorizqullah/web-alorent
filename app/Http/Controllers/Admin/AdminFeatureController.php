<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Item;
use App\Models\Promotion;
use App\Models\RentalInquiry;
use App\Models\RentalInquiryItem;
use App\Models\RentalSchedule;
use App\Models\Setting;
use App\Services\WhatsAppMessageFormatter;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AdminFeatureController extends Controller
{
    public function promotions(): Response
    {
        return Inertia::render('Admin/Promotions', [
            'promotions' => Promotion::query()->orderBy('sort_order')->orderByDesc('id')->get(),
            'stats' => AdminController::buildStats(),
        ]);
    }

    public function storePromotion(Request $request): RedirectResponse
    {
        $data = $this->validatePromotion($request, true);
        $data['media_path'] = AdminController::storeUploadedFile($request->file('media'), 'promotions');
        $data['sort_order'] = (int) ($data['sort_order'] ?? 0);
        $data['is_active'] = $data['is_active'] ?? true;
        unset($data['media']);

        Promotion::query()->create($data);

        return back()->with('success', 'Panel promosi baru berhasil ditambahkan.');
    }

    public function updatePromotion(Request $request, Promotion $promotion): RedirectResponse
    {
        $data = $this->validatePromotion($request, false);
        if (! $request->hasFile('media') && $data['media_type'] !== $promotion->media_type) {
            return back()->withErrors([
                'media' => 'Upload file media baru jika mengubah tipe media.',
            ]);
        }
        if ($request->hasFile('media')) {
            $data['media_path'] = AdminController::storeUploadedFile(
                $request->file('media'),
                'promotions',
                '',
                $promotion->media_path
            );
        }
        unset($data['media']);
        $promotion->update($data);

        return back()->with('success', 'Panel promosi berhasil diperbarui.');
    }

    public function togglePromotion(Promotion $promotion): RedirectResponse
    {
        $promotion->update(['is_active' => ! $promotion->is_active]);

        return back()->with('success', 'Status promosi diperbarui.');
    }

    public function destroyPromotion(Promotion $promotion): RedirectResponse
    {
        AdminController::deletePublicFile($promotion->media_path, 'promotions');
        $promotion->delete();

        return back()->with('success', 'Panel promosi dihapus.');
    }

    public function analytics(Request $request): Response
    {
        $range = (string) $request->query('range', '30d');
        $since = match ($range) {
            '7d' => now()->subDays(7)->startOfDay(),
            'month' => now()->startOfMonth(),
            'all' => null,
            default => now()->subDays(30)->startOfDay(),
        };

        $dealStatuses = ['confirmed', 'completed'];

        $dealInquiriesQuery = RentalInquiry::query()->whereIn('status', $dealStatuses);
        if ($since) {
            $dealInquiriesQuery->where('created_at', '>=', $since);
        }

        $totalDeals = (clone $dealInquiriesQuery)->count();
        $totalRevenue = (int) (clone $dealInquiriesQuery)
            ->selectRaw('COALESCE(SUM(CASE WHEN estimated_total > discount_amount THEN estimated_total - discount_amount ELSE 0 END), 0) as net_total')
            ->value('net_total');

        $topItemsQuery = RentalInquiryItem::query()
            ->join('rental_inquiries', 'rental_inquiries.id', '=', 'rental_inquiry_items.rental_inquiry_id')
            ->select(
                'rental_inquiry_items.item_id',
                'rental_inquiry_items.item_name_snapshot',
                DB::raw('COUNT(DISTINCT rental_inquiry_items.rental_inquiry_id) as rental_count'),
                DB::raw('SUM(rental_inquiry_items.quantity) as total_units'),
                DB::raw('SUM(rental_inquiry_items.quantity * rental_inquiries.duration_days) as rental_days'),
                DB::raw('SUM(rental_inquiry_items.subtotal) as total_revenue')
            )
            ->whereIn('rental_inquiries.status', $dealStatuses)
            ->when($since, fn ($q) => $q->where('rental_inquiries.created_at', '>=', $since))
            ->groupBy('rental_inquiry_items.item_id', 'rental_inquiry_items.item_name_snapshot')
            ->orderByDesc('rental_days')
            ->orderByDesc('total_revenue')
            ->take(10)
            ->get();

        $totalUnitsRented = (int) $topItemsQuery->sum('total_units');

        // 1. Revenue & Volume Bulanan (6 bulan terakhir)
        $trendStart = now()->subMonths(5)->startOfMonth();
        $monthlyBuckets = [];
        for ($i = 0; $i < 6; $i++) {
            $m = $trendStart->copy()->addMonths($i)->format('Y-m');
            $monthlyBuckets[$m] = ['month' => $m, 'revenue' => 0, 'bookings' => 0];
        }
        RentalInquiry::query()
            ->whereIn('status', $dealStatuses)
            ->where('created_at', '>=', $trendStart)
            ->get(['created_at', 'estimated_total', 'discount_amount'])
            ->each(function (RentalInquiry $inq) use (&$monthlyBuckets) {
                $m = $inq->created_at?->format('Y-m');
                if ($m && isset($monthlyBuckets[$m])) {
                    $monthlyBuckets[$m]['bookings']++;
                    $monthlyBuckets[$m]['revenue'] += max(0, (int) $inq->estimated_total - (int) $inq->discount_amount);
                }
            });

        // 2. Utilisasi Unit / Hari (30 hari terakhir)
        $totalCatalogUnits = max(1, Item::query()->count());
        $utilStart = now()->subDays(29)->startOfDay();
        $utilEnd = now()->endOfDay();

        $activeInquiries = RentalInquiry::query()
            ->with('items:id,rental_inquiry_id,quantity')
            ->whereIn('status', $dealStatuses)
            ->whereNotNull('start_date')
            ->where('start_date', '<=', $utilEnd->toDateString())
            ->get(['id', 'start_date', 'duration_days']);

        $activeSchedules = RentalSchedule::query()
            ->whereIn('status', ['confirmed', 'ongoing', 'completed'])
            ->where('start_date', '<=', $utilEnd->toDateString())
            ->where('end_date', '>=', $utilStart->toDateString())
            ->get(['start_date', 'end_date']);

        $dailyUtilization = [];
        for ($d = 0; $d < 30; $d++) {
            $date = $utilStart->copy()->addDays($d)->toDateString();
            $rentedUnits = 0;
            foreach ($activeInquiries as $inq) {
                $start = $inq->start_date->toDateString();
                $end = $inq->start_date->copy()->addDays(max(1, (int) $inq->duration_days) - 1)->toDateString();
                if ($start <= $date && $end >= $date) {
                    $rentedUnits += max(1, (int) $inq->items->sum('quantity'));
                }
            }
            foreach ($activeSchedules as $sched) {
                if ($sched->start_date->toDateString() <= $date && $sched->end_date->toDateString() >= $date) {
                    $rentedUnits += 1;
                }
            }
            $pct = min(100, (int) round(($rentedUnits / $totalCatalogUnits) * 100));
            $dailyUtilization[] = [
                'date' => $date,
                'rented_units' => $rentedUnits,
                'total_units' => $totalCatalogUnits,
                'percent' => $pct,
            ];
        }

        // 3. Funnel Status Pesanan per periode
        $statusCounts = RentalInquiry::query()
            ->when($since, fn ($q) => $q->where('created_at', '>=', $since))
            ->select('status', DB::raw('COUNT(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status');

        $statusFunnel = [
            'pending' => (int) ($statusCounts['pending'] ?? 0) + (int) ($statusCounts['contacted'] ?? 0),
            'confirmed' => (int) ($statusCounts['confirmed'] ?? 0),
            'completed' => (int) ($statusCounts['completed'] ?? 0),
            'cancelled' => (int) ($statusCounts['cancelled'] ?? 0),
        ];

        return Inertia::render('Admin/Analytics', [
            'range' => $range,
            'stats' => AdminController::buildStats(),
            'summary' => [
                'total_deals' => $totalDeals,
                'total_units_rented' => $totalUnitsRented,
                'total_revenue' => $totalRevenue,
            ],
            'topItems' => $topItemsQuery,
            'monthlyTrend' => array_values($monthlyBuckets),
            'dailyUtilization' => $dailyUtilization,
            'statusFunnel' => $statusFunnel,
        ]);
    }

    public function calendar(Request $request): Response
    {
        $month = (string) $request->query('month', now()->format('Y-m'));
        if (! preg_match('/^\d{4}-\d{2}$/', $month)) {
            $month = now()->format('Y-m');
        }

        $monthStart = \Carbon\Carbon::createFromFormat('Y-m', $month)->startOfMonth()->toDateString();
        $monthEnd = \Carbon\Carbon::createFromFormat('Y-m', $month)->endOfMonth()->toDateString();

        $inquiryEvents = RentalInquiry::query()
            ->with('items')
            ->whereIn('status', ['contacted', 'confirmed', 'completed'])
            ->whereNotNull('start_date')
            ->where('start_date', '<=', $monthEnd)
            ->orderBy('start_date')
            ->get()
            ->filter(function (RentalInquiry $inq) use ($monthStart) {
                $endDate = $inq->start_date->copy()->addDays(max(0, (int) $inq->duration_days - 1));

                return $endDate->toDateString() >= $monthStart;
            })
            ->map(function (RentalInquiry $inq) {
                $endDate = $inq->start_date->copy()->addDays(max(0, (int) $inq->duration_days - 1));

                return [
                    'id' => 'inq-'.$inq->id,
                    'source' => 'inquiry',
                    'inquiry_id' => $inq->id,
                    'code' => $inq->inquiry_code,
                    'customer_name' => $inq->customer_name,
                    'customer_phone' => $inq->customer_phone,
                    'item_summary' => $inq->items
                        ->map(fn ($it) => "{$it->item_name_snapshot} x{$it->quantity}")
                        ->implode(', '),
                    'start_date' => $inq->start_date->format('Y-m-d'),
                    'end_date' => $endDate->format('Y-m-d'),
                    'status' => $inq->status,
                    'notes' => $inq->notes,
                ];
            });

        $manualEvents = RentalSchedule::query()
            ->where('start_date', '<=', $monthEnd)
            ->where('end_date', '>=', $monthStart)
            ->orderBy('start_date')
            ->get()
            ->map(fn (RentalSchedule $s) => [
                'id' => 'sched-'.$s->id,
                'schedule_id' => $s->id,
                'source' => 'manual',
                'code' => 'MANUAL-'.$s->id,
                'customer_name' => $s->customer_name,
                'customer_phone' => $s->customer_phone,
                'item_summary' => $s->item_summary,
                'start_date' => $s->start_date->format('Y-m-d'),
                'end_date' => $s->end_date->format('Y-m-d'),
                'status' => $s->status,
                'notes' => $s->notes,
            ]);

        return Inertia::render('Admin/Calendar', [
            'month' => $month,
            'events' => $inquiryEvents->concat($manualEvents)->values(),
            'stats' => AdminController::buildStats(),
        ]);
    }

    public function storeSchedule(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'customer_name' => ['required', 'string', 'max:120'],
            'customer_phone' => ['nullable', 'string', 'max:30'],
            'item_summary' => ['required', 'string', 'max:255'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'notes' => ['nullable', 'string', 'max:500'],
            'status' => ['nullable', 'in:confirmed,ongoing,completed,cancelled'],
        ]);

        RentalSchedule::query()->create([
            'customer_name' => strip_tags($data['customer_name']),
            'customer_phone' => $data['customer_phone'] ?? null,
            'item_summary' => strip_tags($data['item_summary']),
            'start_date' => $data['start_date'],
            'end_date' => $data['end_date'],
            'notes' => isset($data['notes']) ? strip_tags($data['notes']) : null,
            'status' => $data['status'] ?? 'confirmed',
        ]);

        return back()->with('success', 'Jadwal sewa manual berhasil ditambahkan.');
    }

    public function updateSchedule(Request $request, RentalSchedule $schedule): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', 'in:confirmed,ongoing,completed,cancelled'],
        ]);

        $schedule->update(['status' => $data['status']]);

        return back()->with('success', 'Status jadwal sewa diperbarui.');
    }

    public function destroySchedule(RentalSchedule $schedule): RedirectResponse
    {
        $schedule->delete();

        return back()->with('success', 'Jadwal sewa manual dihapus.');
    }

    public function invoice(RentalInquiry $inquiry): Response
    {
        if (! $inquiry->invoice_number) {
            $inquiry->update([
                'invoice_number' => 'INV-'.now()->format('Ymd').'-'.str_pad((string) $inquiry->id, 4, '0', STR_PAD_LEFT),
                'invoice_date' => $inquiry->invoice_date ?? $inquiry->created_at?->toDateString() ?? now()->toDateString(),
                'due_date' => $inquiry->due_date ?? $inquiry->start_date?->toDateString() ?? now()->toDateString(),
            ]);
        }

        $inquiry->load('items');

        return Inertia::render('Admin/Invoice', [
            'inquiry' => $inquiry,
            'catalogItems' => Item::query()->orderBy('name')->get(['id', 'name', 'daily_price', 'discount_percent']),
            'business' => [
                'name' => Setting::getValue('business_name', 'Alorent Camera & Equipment Rental'),
                'whatsapp' => Setting::getValue('whatsapp_number', '628139498943'),
                'address' => Setting::getValue('business_address', 'Studio Alorent Camera'),
            ],
        ]);
    }

    public function updateInvoice(Request $request, RentalInquiry $inquiry): RedirectResponse
    {
        $data = $request->validate([
            'invoice_date' => ['nullable', 'date'],
            'due_date' => ['nullable', 'date'],
            'start_date' => ['nullable', 'date'],
            'duration_days' => ['required', 'integer', 'min:1', 'max:90'],
            'payment_status' => ['required', 'in:unpaid,dp,paid,overdue,cancelled'],
            'customer_name' => ['required', 'string', 'max:120'],
            'customer_phone' => ['required', 'string', 'min:8', 'max:25', 'regex:/^(?=.*\d)[0-9+\-\s()]{8,25}$/'],
            'customer_address' => ['nullable', 'string', 'max:255'],
            'discount_amount' => ['nullable', 'integer', 'min:0'],
            'additional_fee_label' => ['nullable', 'string', 'max:120'],
            'additional_fee_amount' => ['nullable', 'integer', 'min:0'],
            'dp_amount' => ['nullable', 'integer', 'min:0'],
            'payment_method' => ['required', 'in:Transfer Bank,QRIS,Tunai'],
            'bank_account' => ['nullable', 'string', 'max:120'],
            'invoice_notes' => ['nullable', 'string', 'max:1000'],
            'items' => ['required', 'array', 'min:1', 'max:50'],
            'items.*.item_id' => ['nullable', 'integer', 'exists:items,id'],
            'items.*.item_name_snapshot' => ['required', 'string', 'max:180'],
            'items.*.daily_price_snapshot' => ['required', 'integer', 'min:0'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:100'],
            'items.*.discount_percent' => ['nullable', 'integer', 'min:0', 'max:100'],
        ]);

        $durationDays = (int) $data['duration_days'];
        $additionalFee = (int) ($data['additional_fee_amount'] ?? 0);

        DB::transaction(function () use ($inquiry, $data, $durationDays, $additionalFee) {
            $itemsTotal = 0;
            $payload = [];

            foreach ($data['items'] as $entry) {
                $price = (int) $entry['daily_price_snapshot'];
                $qty = (int) $entry['quantity'];
                $discPct = (int) ($entry['discount_percent'] ?? 0);
                $subtotal = (int) round(($price * $qty * $durationDays * (100 - $discPct)) / 100);
                $itemsTotal += $subtotal;

                $payload[] = [
                    'item_id' => $entry['item_id'] ?: null,
                    'item_name_snapshot' => strip_tags($entry['item_name_snapshot']),
                    'daily_price_snapshot' => $price,
                    'quantity' => $qty,
                    'discount_percent' => $discPct,
                    'subtotal' => $subtotal,
                ];
            }

            $inquiry->items()->delete();
            $inquiry->items()->createMany($payload);

            $inquiry->update([
                'invoice_date' => $data['invoice_date'] ?? $inquiry->invoice_date,
                'due_date' => $data['due_date'] ?? $inquiry->due_date,
                'start_date' => $data['start_date'] ?? null,
                'duration_days' => $durationDays,
                'payment_status' => $data['payment_status'],
                'customer_name' => strip_tags($data['customer_name']),
                'customer_phone' => WhatsAppMessageFormatter::normalizePhone($data['customer_phone']),
                'customer_address' => isset($data['customer_address']) ? strip_tags($data['customer_address']) : null,
                'estimated_total' => $itemsTotal + $additionalFee,
                'discount_amount' => (int) ($data['discount_amount'] ?? 0),
                'additional_fee_label' => isset($data['additional_fee_label']) ? strip_tags($data['additional_fee_label']) : null,
                'additional_fee_amount' => $additionalFee,
                'dp_amount' => (int) ($data['dp_amount'] ?? 0),
                'payment_method' => $data['payment_method'],
                'bank_account' => $data['bank_account'] ?? $inquiry->bank_account,
                'invoice_notes' => isset($data['invoice_notes']) ? strip_tags($data['invoice_notes']) : null,
            ]);
        });

        return back()->with('success', 'Rincian invoice berhasil disimpan.');
    }

    private function validatePromotion(Request $request, bool $mediaRequired): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'subtitle' => ['nullable', 'string', 'max:255'],
            'placement' => ['required', 'in:beranda,catalog,both'],
            'media_type' => ['required', 'in:image,video'],
            'cta_label' => ['nullable', 'string', 'max:80'],
            'cta_url' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:999'],
            'is_active' => ['boolean'],
            'starts_at' => ['nullable', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'media' => [$mediaRequired ? 'required' : 'nullable', 'file', 'mimetypes:image/jpeg,image/png,image/webp,video/mp4,video/webm', 'max:20480'],
        ]);
    }
}
