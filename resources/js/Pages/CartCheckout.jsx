import { Head, Link } from '@inertiajs/react';
import { Camera, CheckCircle2, Copy, ExternalLink, MessageCircle, Minus, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import PortalLayout from '../Components/PortalLayout';
import { useCart } from '../context/CartContext';
import { addDaysToIso, buildPreviewWaMessage, diffDaysIso, formatRupiah } from '../lib/format';

export default function CartCheckout() {
    const {
        items,
        durationDays,
        startDate,
        estimatedTotal,
        updateQuantity,
        removeItem,
        setDurationDays,
        setStartDate,
        clearCart,
    } = useCart();

    const [customerName, setCustomerName] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [notes, setNotes] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [submittedResult, setSubmittedResult] = useState(null);
    const [copied, setCopied] = useState(false);

    const todayIso = new Date().toISOString().slice(0, 10);
    const endDate = startDate ? addDaysToIso(startDate, durationDays) : '';

    const handleStartDateChange = (nextStart) => {
        setStartDate(nextStart);
    };

    const handleEndDateChange = (nextEnd) => {
        if (!nextEnd) {
            setStartDate('');
            return;
        }
        const baseStart = startDate || todayIso;
        if (!startDate) {
            setStartDate(baseStart);
        }
        const diff = diffDaysIso(baseStart, nextEnd);
        if (diff !== null) {
            setDurationDays(Math.min(90, Math.max(1, diff)));
        }
    };

    const previewMessage = buildPreviewWaMessage({
        customerName,
        customerPhone,
        startDate,
        endDate,
        durationDays,
        notes,
        items,
        total: estimatedTotal,
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (items.length === 0) return;

        setSubmitting(true);
        setErrorMsg('');

        try {
            const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
            const xsrfCookie = document.cookie
                .split('; ')
                .find((c) => c.startsWith('XSRF-TOKEN='))
                ?.split('=')[1];

            const res = await fetch('/inquiries', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                    ...(xsrfCookie ? { 'X-XSRF-TOKEN': decodeURIComponent(xsrfCookie) } : {}),
                },
                body: JSON.stringify({
                    customer_name: customerName,
                    customer_phone: customerPhone,
                    start_date: startDate || null,
                    duration_days: durationDays,
                    notes: notes || null,
                    items: items.map((it) => ({ item_id: it.id, quantity: it.quantity })),
                }),
            });

            const json = await res.json();
            if (!res.ok) {
                const firstErr = json?.errors ? Object.values(json.errors).flat()[0] : json?.message;
                setErrorMsg(firstErr || 'Terjadi kesalahan saat memproses pesanan.');
                return;
            }

            setSubmittedResult(json.data);
            clearCart();
            window.open(json.data.whatsapp_url, '_blank', 'noopener,noreferrer');
        } catch {
            setErrorMsg('Gagal terhubung ke server. Silakan coba lagi.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleCopy = async (text) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            // ignore clipboard failure
        }
    };

    return (
        <PortalLayout>
            <Head title="Keranjang & Checkout WhatsApp" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[#3A4950]">
                        Keranjang Sewa &amp; Checkout WhatsApp
                    </h1>
                    <p className="text-sm text-[#3A4950]/75 mt-1">
                        Periksa daftar alat, isi data penyewa, lalu kirim format pesanan ke WhatsApp Admin.
                    </p>
                </div>

                {submittedResult ? (
                    <div className="bg-white border border-[#E1DAD0] rounded-lg p-6 sm:p-8 max-w-2xl space-y-5">
                        <div className="flex items-center gap-3 text-[#059669]">
                            <CheckCircle2 className="w-7 h-7" />
                            <div>
                                <h2 className="text-lg font-bold text-[#3A4950]">Pesanan Tercatat &amp; Siap Dikirim</h2>
                                <p className="text-xs text-[#3A4950]/70 tabular-nums">
                                    Kode Pesanan: <strong>{submittedResult.inquiry_code}</strong> • Estimasi:{' '}
                                    <strong>{formatRupiah(submittedResult.estimated_total)}</strong>
                                </p>
                            </div>
                        </div>

                        <pre className="p-4 rounded-md bg-[#FAFAF9] border border-[#E1DAD0] text-xs text-[#3A4950] whitespace-pre-wrap font-sans leading-relaxed">
                            {submittedResult.whatsapp_message}
                        </pre>

                        <div className="flex flex-wrap gap-3">
                            <a
                                href={submittedResult.whatsapp_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-2 h-10 px-5 rounded-md bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-semibold"
                            >
                                <MessageCircle className="w-4 h-4" />
                                <span>Buka WhatsApp Admin</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                            <button
                                type="button"
                                onClick={() => handleCopy(submittedResult.whatsapp_message)}
                                className="inline-flex items-center gap-2 h-10 px-4 rounded-md border border-[#E1DAD0] bg-white text-sm font-semibold text-[#3A4950] cursor-pointer"
                            >
                                <Copy className="w-4 h-4" />
                                <span>{copied ? 'Tersalin!' : 'Salin Format Pesan'}</span>
                            </button>
                            <Link
                                href="/catalog"
                                className="inline-flex items-center h-10 px-4 rounded-md text-sm font-semibold text-[#CA4C12] hover:underline"
                            >
                                Kembali ke Katalog
                            </Link>
                        </div>
                    </div>
                ) : items.length === 0 ? (
                    <div className="bg-white border border-[#E1DAD0] rounded-lg p-12 text-center space-y-3">
                        <p className="text-base font-bold text-[#3A4950]">Keranjang sewa masih kosong.</p>
                        <p className="text-sm text-[#3A4950]/70">
                            Pilih kamera, lensa, atau lighting dari katalog terlebih dahulu.
                        </p>
                        <Link
                            href="/catalog"
                            className="inline-flex items-center h-10 px-5 rounded-md bg-[#CA4C12] hover:bg-[#B03F0D] text-[#FAFAF9] text-sm font-semibold"
                        >
                            Jelajahi Katalog Alat
                        </Link>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        {/* Left: Cart Items + Customer Form */}
                        <div className="lg:col-span-7 space-y-6">
                            <div className="bg-white border border-[#E1DAD0] rounded-lg p-5 space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E1DAD0]">
                                    <h2 className="text-base font-bold text-[#3A4950]">
                                        Daftar Alat Disewa ({items.length} Jenis)
                                    </h2>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-semibold text-[#3A4950]/75">Durasi Sewa:</span>
                                        <div className="flex items-center gap-1.5 bg-[#FAFAF9] border border-[#E1DAD0] rounded-md px-2 h-8">
                                            <button
                                                type="button"
                                                onClick={() => setDurationDays(durationDays - 1)}
                                                className="p-1 cursor-pointer"
                                            >
                                                <Minus className="w-3 h-3" />
                                            </button>
                                            <span className="text-xs font-bold tabular-nums px-1">{durationDays} Hari</span>
                                            <button
                                                type="button"
                                                onClick={() => setDurationDays(durationDays + 1)}
                                                className="p-1 text-[#CA4C12] cursor-pointer"
                                            >
                                                <Plus className="w-3 h-3" />
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div className="divide-y divide-[#E1DAD0]">
                                    {items.map((it) => (
                                        <div key={it.id} className="py-4 flex items-center gap-4">
                                            <div className="w-16 h-16 rounded-md bg-[#FAFAF9] border border-[#E1DAD0] flex items-center justify-center shrink-0 overflow-hidden">
                                                {it.image_path ? (
                                                    <img
                                                        src={it.image_path}
                                                        alt={it.name}
                                                        className="w-full h-full object-contain p-1.5"
                                                    />
                                                ) : (
                                                    <Camera className="w-6 h-6 text-[#3A4950]/35" />
                                                )}
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <p className="text-[11px] font-medium text-[#3A4950]/65">
                                                    {it.category}
                                                </p>
                                                <Link
                                                    href={`/items/${it.slug}`}
                                                    className="text-sm font-semibold text-[#3A4950] hover:text-[#CA4C12] block truncate"
                                                >
                                                    {it.name}
                                                </Link>
                                                <p className="text-xs text-[#3A4950]/70 tabular-nums mt-0.5">
                                                    {formatRupiah(it.daily_price)}/hari × {durationDays} hari
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-3 shrink-0">
                                                <div className="flex items-center gap-1 bg-[#FAFAF9] border border-[#E1DAD0] rounded-md px-1.5 h-8">
                                                    <button
                                                        type="button"
                                                        onClick={() => updateQuantity(it.id, it.quantity - 1)}
                                                        className="p-1 cursor-pointer"
                                                    >
                                                        <Minus className="w-3 h-3" />
                                                    </button>
                                                    <span className="text-xs font-bold tabular-nums px-1">
                                                        {it.quantity}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => updateQuantity(it.id, it.quantity + 1)}
                                                        className="p-1 text-[#CA4C12] cursor-pointer"
                                                    >
                                                        <Plus className="w-3 h-3" />
                                                    </button>
                                                </div>

                                                <div className="text-right min-w-[92px]">
                                                    <div className="text-sm font-bold text-[#3A4950] tabular-nums">
                                                        {formatRupiah(it.daily_price * it.quantity * durationDays)}
                                                    </div>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(it.id)}
                                                    className="p-1.5 text-[#3A4950]/50 hover:text-[#DC2626] cursor-pointer"
                                                    aria-label="Hapus item"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Customer Form */}
                            <div className="bg-white border border-[#E1DAD0] rounded-lg p-5 space-y-4">
                                <h2 className="text-base font-bold text-[#3A4950]">Data Penyewa</h2>

                                {errorMsg && (
                                    <div className="p-3 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#DC2626]">
                                        {errorMsg}
                                    </div>
                                )}

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-[#3A4950] mb-1.5">
                                            Nama Lengkap *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={customerName}
                                            onChange={(e) => setCustomerName(e.target.value)}
                                            placeholder="Contoh: Budi Santoso"
                                            className="w-full h-10 px-3 text-sm bg-[#FAFAF9] border border-[#E1DAD0] rounded-md focus:outline-none focus:border-[#CA4C12]"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-[#3A4950] mb-1.5">
                                            Nomor WhatsApp *
                                        </label>
                                        <input
                                            type="tel"
                                            inputMode="tel"
                                            required
                                            minLength={8}
                                            maxLength={16}
                                            pattern="^(\+?62|0)\d{7,14}$"
                                            title="Masukkan nomor telepon/WhatsApp yang valid (hanya angka, contoh: 081234567890)"
                                            value={customerPhone}
                                            onChange={(e) => setCustomerPhone(e.target.value.replace(/(?!^\+)[^\d]/g, ''))}
                                            placeholder="0812xxxxxxxx"
                                            className="w-full h-10 px-3 text-sm tabular-nums bg-[#FAFAF9] border border-[#E1DAD0] rounded-md focus:outline-none focus:border-[#CA4C12]"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label
                                            htmlFor="rental-start-date"
                                            className="block text-xs font-semibold text-[#3A4950] mb-1.5"
                                        >
                                            Tanggal Mulai Sewa (Opsional)
                                        </label>
                                        <input
                                            id="rental-start-date"
                                            type="date"
                                            min={todayIso}
                                            value={startDate}
                                            onChange={(e) => handleStartDateChange(e.target.value)}
                                            className="w-full h-10 px-3 text-sm tabular-nums bg-[#FAFAF9] border border-[#E1DAD0] rounded-md focus:outline-none focus:border-[#CA4C12]"
                                        />
                                    </div>
                                    <div>
                                        <label
                                            htmlFor="rental-end-date"
                                            className="block text-xs font-semibold text-[#3A4950] mb-1.5"
                                        >
                                            Tanggal Akhir Sewa (Opsional)
                                        </label>
                                        <input
                                            id="rental-end-date"
                                            type="date"
                                            min={startDate ? addDaysToIso(startDate, 1) : addDaysToIso(todayIso, 1)}
                                            value={endDate}
                                            onChange={(e) => handleEndDateChange(e.target.value)}
                                            className="w-full h-10 px-3 text-sm tabular-nums bg-[#FAFAF9] border border-[#E1DAD0] rounded-md focus:outline-none focus:border-[#CA4C12]"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-[#3A4950] mb-1.5">
                                        Catatan Tambahan (Opsional)
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        placeholder="Jam pengambilan, kebutuhan tambahan, dll..."
                                        className="w-full p-3 text-sm bg-[#FAFAF9] border border-[#E1DAD0] rounded-md focus:outline-none focus:border-[#CA4C12]"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Right: Summary + Live WhatsApp Message Preview */}
                        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
                            <div className="bg-white border border-[#E1DAD0] rounded-lg p-5 space-y-4">
                                <h2 className="text-base font-bold text-[#3A4950]">Ringkasan Pesanan</h2>
                                <div className="space-y-2 text-sm">
                                    {items.map((it) => (
                                        <div key={it.id} className="flex justify-between gap-2 text-xs">
                                            <span className="text-[#3A4950]/80 truncate">
                                                {it.name} (x{it.quantity} • {durationDays} hr)
                                            </span>
                                            <span className="font-semibold tabular-nums shrink-0">
                                                {formatRupiah(it.daily_price * it.quantity * durationDays)}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <div className="pt-3 border-t border-[#E1DAD0] flex items-center justify-between">
                                    <span className="text-sm font-bold text-[#3A4950]">Total Estimasi</span>
                                    <span className="text-2xl font-bold text-[#CA4C12] tabular-nums">
                                        {formatRupiah(estimatedTotal)}
                                    </span>
                                </div>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full h-11 rounded-md bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                                >
                                    <MessageCircle className="w-4 h-4" />
                                    <span>{submitting ? 'Memproses...' : 'Kirim Pesanan ke WhatsApp Admin'}</span>
                                </button>
                            </div>

                            <div className="bg-white border border-[#E1DAD0] rounded-lg p-5 space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-[#3A4950]">Live Preview Pesan WhatsApp</span>
                                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#ECFDF5] text-[#059669]">
                                        Auto-formatted
                                    </span>
                                </div>
                                <pre className="p-3.5 rounded-md bg-[#FAFAF9] border border-[#E1DAD0] text-xs text-[#3A4950] whitespace-pre-wrap font-sans leading-relaxed">
                                    {previewMessage}
                                </pre>
                            </div>
                        </div>
                    </form>
                )}
            </div>
        </PortalLayout>
    );
}
