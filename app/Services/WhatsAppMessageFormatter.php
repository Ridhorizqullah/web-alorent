<?php

namespace App\Services;

use App\Models\RentalInquiry;

class WhatsAppMessageFormatter
{
    /**
     * Normalize Indonesian phone numbers (e.g. 0812..., +62812...) to 62812...
     */
    public static function normalizePhone(string $phone): string
    {
        $digits = preg_replace('/\D+/', '', $phone) ?? '';
        if ($digits === '') {
            return '6281234567890';
        }
        if (str_starts_with($digits, '0')) {
            return '62'.substr($digits, 1);
        }
        if (! str_starts_with($digits, '62')) {
            return '62'.$digits;
        }

        return $digits;
    }

    public static function formatInquiryMessage(RentalInquiry $inquiry): string
    {
        $inquiry->loadMissing('items');

        $startDateText = $inquiry->start_date
            ? $inquiry->start_date->format('d M Y')
            : 'Fleksibel (konfirmasi admin)';

        $lines = [
            'Halo Admin Alorent, saya ingin melakukan pemesanan sewa:',
            "Kode: {$inquiry->inquiry_code}",
            "Nama: {$inquiry->customer_name}",
            "No. WA: {$inquiry->customer_phone}",
            "Durasi Sewa: {$inquiry->duration_days} hari (Mulai: {$startDateText})",
            '',
            'Daftar Barang:',
        ];

        foreach ($inquiry->items as $item) {
            $priceFmt = number_format($item->daily_price_snapshot, 0, ',', '.');
            $subFmt = number_format($item->subtotal, 0, ',', '.');
            $lines[] = "- {$item->item_name_snapshot} x{$item->quantity} (Rp {$priceFmt}/hari) = Rp {$subFmt}";
        }

        $totalFmt = number_format($inquiry->estimated_total, 0, ',', '.');
        $lines[] = '';
        $lines[] = "Estimasi Total: Rp {$totalFmt}";

        if (filled($inquiry->notes)) {
            $lines[] = "Catatan: {$inquiry->notes}";
        }

        return implode("\n", $lines);
    }

    public static function buildWhatsAppUrl(string $businessNumber, string $message): string
    {
        $normalized = self::normalizePhone($businessNumber);

        return "https://wa.me/{$normalized}?text=".rawurlencode($message);
    }
}
