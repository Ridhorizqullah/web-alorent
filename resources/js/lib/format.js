export function formatRupiah(amount) {
    const num = Number(amount) || 0;
    return 'Rp ' + num.toLocaleString('id-ID');
}

export function normalizeWaPhone(phone) {
    const digits = String(phone || '').replace(/\D+/g, '');
    if (!digits) return '6281234567890';
    if (digits.startsWith('0')) return '62' + digits.slice(1);
    if (!digits.startsWith('62')) return '62' + digits;
    return digits;
}

export function buildPreviewWaMessage({ customerName, customerPhone, startDate, durationDays, notes, items, total }) {
    const startText = startDate || 'Fleksibel (konfirmasi admin)';
    const lines = [
        'Halo Admin Alorent, saya ingin melakukan pemesanan sewa:',
        `Nama: ${customerName || '-'}`,
        `No. WA: ${customerPhone || '-'}`,
        `Durasi Sewa: ${durationDays} hari (Mulai: ${startText})`,
        '',
        'Daftar Barang:',
        ...items.map(
            (it) =>
                `- ${it.name} x${it.quantity} (${formatRupiah(it.daily_price)}/hari) = ${formatRupiah(
                    it.daily_price * it.quantity * durationDays
                )}`
        ),
        '',
        `Estimasi Total: ${formatRupiah(total)}`,
    ];

    if (notes && notes.trim()) {
        lines.push(`Catatan: ${notes.trim()}`);
    }

    return lines.join('\n');
}
