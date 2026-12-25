export const DEFAULT_WA_NUMBER = '628139498943';

export function formatRupiah(amount) {
    const num = Number(amount) || 0;
    return 'Rp ' + num.toLocaleString('id-ID');
}

export function getEffectiveDailyPrice(item) {
    const base = Number(item?.daily_price) || 0;
    const discount = Number(item?.discount_percent) || 0;
    if (discount > 0 && discount <= 90) {
        return Math.round((base * (100 - discount)) / 100);
    }
    return base;
}

export function calculateRentalSubtotal(dailyPrice, quantity = 1, durationDays = 1) {
    const price = Math.max(0, Number(dailyPrice) || 0);
    const qty = Math.max(1, Number(quantity) || 1);
    const days = Math.max(1, Number(durationDays) || 1);
    return price * qty * days;
}

export function normalizeWaPhone(phone) {
    const digits = String(phone || '').replace(/\D+/g, '');
    if (!digits) return DEFAULT_WA_NUMBER;
    if (digits.startsWith('0')) return '62' + digits.slice(1);
    if (!digits.startsWith('62')) return '62' + digits;
    return digits;
}

export function buildWhatsAppUrl(phone, message = '') {
    const normalized = normalizeWaPhone(phone);
    const base = `https://wa.me/${normalized}`;
    return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function addDaysToIso(isoDate, days) {
    if (!isoDate) return '';
    const [y, m, d] = isoDate.split('-').map(Number);
    if (!y || !m || !d) return '';
    const dt = new Date(Date.UTC(y, m - 1, d + Number(days || 0)));
    return dt.toISOString().slice(0, 10);
}

export function diffDaysIso(startIso, endIso) {
    if (!startIso || !endIso) return null;
    const [sy, sm, sd] = startIso.split('-').map(Number);
    const [ey, em, ed] = endIso.split('-').map(Number);
    if (!sy || !sm || !sd || !ey || !em || !ed) return null;
    const startUtc = Date.UTC(sy, sm - 1, sd);
    const endUtc = Date.UTC(ey, em - 1, ed);
    return Math.round((endUtc - startUtc) / 86400000);
}

export function formatShortDateId(isoDate) {
    if (!isoDate) return '';
    const [y, m, d] = isoDate.split('-').map(Number);
    if (!y || !m || !d) return isoDate;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    return `${String(d).padStart(2, '0')} ${months[m - 1]} ${y}`;
}

export function buildContactWaMessage({ purpose, senderName, schedule, notes }) {
    const lines = [
        'Halo Admin Alorent,',
        `Keperluan: ${purpose || '-'}`,
        `Nama / PH: ${senderName?.trim() || '-'}`,
        `Tanggal & Durasi: ${schedule?.trim() || '-'}`,
    ];

    if (notes && notes.trim()) {
        lines.push(`Catatan: ${notes.trim()}`);
    }

    return lines.join('\n');
}

export function buildPreviewWaMessage({
    customerName,
    customerPhone,
    startDate,
    endDate,
    durationDays,
    notes,
    items,
    total,
}) {
    const startText = startDate ? formatShortDateId(startDate) : 'Fleksibel (konfirmasi admin)';
    const resolvedEnd = endDate || (startDate ? addDaysToIso(startDate, durationDays) : '');
    const endText = resolvedEnd ? ` · Selesai: ${formatShortDateId(resolvedEnd)}` : '';
    const lines = [
        'Halo Admin Alorent, saya ingin melakukan pemesanan sewa:',
        `Nama: ${customerName || '-'}`,
        `No. WA: ${customerPhone || '-'}`,
        `Durasi Sewa: ${durationDays} hari (Mulai: ${startText}${endText})`,
        '',
        'Daftar Barang:',
        ...items.map(
            (it) =>
                `- ${it.name} x${it.quantity} (${formatRupiah(it.daily_price)}/hari) = ${formatRupiah(
                    calculateRentalSubtotal(it.daily_price, it.quantity, durationDays)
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
