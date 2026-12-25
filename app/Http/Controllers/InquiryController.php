<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreInquiryRequest;
use App\Models\Item;
use App\Models\RentalInquiry;
use App\Models\Setting;
use App\Services\WhatsAppMessageFormatter;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class InquiryController extends Controller
{
    public function checkout(): Response
    {
        return Inertia::render('CartCheckout');
    }

    public function store(StoreInquiryRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $durationDays = (int) $validated['duration_days'];

        $requestedItems = collect($validated['items']);

        $inquiry = DB::transaction(function () use ($validated, $durationDays, $requestedItems) {
            $dbItems = Item::query()
                ->whereIn('id', $requestedItems->pluck('item_id'))
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $inquiryItemsPayload = [];
            $estimatedTotal = 0;

            $overlappingConfirmed = collect();
            if (! empty($validated['start_date'])) {
                $reqStart = \Carbon\Carbon::parse($validated['start_date'])->toDateString();
                $reqEnd = \Carbon\Carbon::parse($validated['start_date'])->addDays(max(1, $durationDays) - 1)->toDateString();
                $overlappingConfirmed = RentalInquiry::query()
                    ->with('items')
                    ->where('status', 'confirmed')
                    ->whereNotNull('start_date')
                    ->where('start_date', '<=', $reqEnd)
                    ->get()
                    ->filter(fn (RentalInquiry $other) => $other->start_date->copy()->addDays(max(1, (int) $other->duration_days) - 1)->toDateString() >= $reqStart);
            }

            foreach ($requestedItems as $entry) {
                $item = $dbItems->get($entry['item_id']);
                if (! $item || ! $item->is_available) {
                    throw ValidationException::withMessages([
                        'items' => ["Unit '{$item?->name}' sedang tidak tersedia untuk disewa."],
                    ]);
                }

                $qty = (int) $entry['quantity'];
                $usedOnDates = $overlappingConfirmed->sum(fn (RentalInquiry $other) => $other->items->where('item_id', $item->id)->sum('quantity'));
                if ($qty + $usedOnDates > $item->stock_qty) {
                    $availableOnDates = max(0, $item->stock_qty - $usedOnDates);
                    throw ValidationException::withMessages([
                        'items' => ["Jumlah '{$item->name}' melebihi stok tersedia pada tanggal tersebut ({$availableOnDates} {$item->unit})."],
                    ]);
                }

                $unitPrice = $item->effectiveDailyPrice();
                $subtotal = $unitPrice * $qty * $durationDays;
                $estimatedTotal += $subtotal;

                $inquiryItemsPayload[] = [
                    'item_id' => $item->id,
                    'item_name_snapshot' => $item->name,
                    'daily_price_snapshot' => $unitPrice,
                    'quantity' => $qty,
                    'subtotal' => $subtotal,
                ];
            }

            $normalizedPhone = WhatsAppMessageFormatter::normalizePhone($validated['customer_phone']);

            // Prevent accidental double-click / duplicate submission within 15 seconds.
            $recentDuplicate = RentalInquiry::query()
                ->where('customer_phone', $normalizedPhone)
                ->where('duration_days', $durationDays)
                ->where('estimated_total', $estimatedTotal)
                ->where('status', 'pending')
                ->where('created_at', '>=', now()->subSeconds(15))
                ->first();

            if ($recentDuplicate) {
                return $recentDuplicate->load('items');
            }

            $code = 'ALR-'.now()->format('Ymd').'-'.strtoupper(Str::random(8));

            $inquiry = RentalInquiry::query()->create([
                'inquiry_code' => $code,
                'customer_name' => strip_tags($validated['customer_name']),
                'customer_phone' => $normalizedPhone,
                'start_date' => $validated['start_date'] ?? null,
                'duration_days' => $durationDays,
                'notes' => isset($validated['notes']) ? strip_tags($validated['notes']) : null,
                'estimated_total' => $estimatedTotal,
                'status' => 'pending',
            ]);

            $inquiry->items()->createMany($inquiryItemsPayload);

            return $inquiry;
        });

        $businessNumber = Setting::getValue('whatsapp_number', '628139498943');
        $message = WhatsAppMessageFormatter::formatInquiryMessage($inquiry);
        $whatsappUrl = WhatsAppMessageFormatter::buildWhatsAppUrl($businessNumber, $message);

        return response()->json([
            'status' => 'success',
            'message' => 'Pesanan berhasil dicatat. Mengarahkan ke WhatsApp Admin.',
            'data' => [
                'inquiry_code' => $inquiry->inquiry_code,
                'estimated_total' => $inquiry->estimated_total,
                'whatsapp_message' => $message,
                'whatsapp_url' => $whatsappUrl,
            ],
        ], 201);
    }
}
