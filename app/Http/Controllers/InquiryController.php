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

            foreach ($requestedItems as $entry) {
                $item = $dbItems->get($entry['item_id']);
                if (! $item || ! $item->is_available) {
                    throw ValidationException::withMessages([
                        'items' => ["Unit '{$item?->name}' sedang tidak tersedia untuk disewa."],
                    ]);
                }

                $qty = (int) $entry['quantity'];
                if ($qty > $item->stock_qty) {
                    throw ValidationException::withMessages([
                        'items' => ["Jumlah '{$item->name}' melebihi stok tersedia ({$item->stock_qty} {$item->unit})."],
                    ]);
                }

                $subtotal = $item->daily_price * $qty * $durationDays;
                $estimatedTotal += $subtotal;

                $inquiryItemsPayload[] = [
                    'item_id' => $item->id,
                    'item_name_snapshot' => $item->name,
                    'daily_price_snapshot' => $item->daily_price,
                    'quantity' => $qty,
                    'subtotal' => $subtotal,
                ];
            }

            $code = 'ALR-'.now()->format('Ymd').'-'.strtoupper(Str::random(8));

            $inquiry = RentalInquiry::query()->create([
                'inquiry_code' => $code,
                'customer_name' => strip_tags($validated['customer_name']),
                'customer_phone' => WhatsAppMessageFormatter::normalizePhone($validated['customer_phone']),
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
