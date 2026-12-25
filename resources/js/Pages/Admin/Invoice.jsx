import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Mail, Phone, Plus, Printer, Search, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { addDaysToIso, diffDaysIso, formatRupiah, formatShortDateId, getEffectiveDailyPrice } from '../../lib/format';

const PAYMENT_STATUSES = [
    { value: 'unpaid', label: 'Belum Bayar', badge: 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]' },
    { value: 'dp', label: 'DP', badge: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]' },
    { value: 'paid', label: 'Lunas', badge: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]' },
    { value: 'overdue', label: 'Overdue', badge: 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]' },
    { value: 'cancelled', label: 'Dibatalkan', badge: 'bg-[#F3F4F6] text-[#4B5563] border-[#E5E7EB]' },
];

const PAYMENT_METHODS = ['Transfer Bank', 'QRIS', 'Tunai'];

const BANK_ACCOUNTS = [
    'BCA 7940373152 a.n. ALAN PRATAMA PUTRA',
    'Mandiri 1300012345678 a.n. ALORENT CAMERA',
    'QRIS Studio Alorent Camera',
];

function formatIdrPlain(amount) {
    return (Number(amount) || 0).toLocaleString('id-ID');
}

export default function Invoice({ inquiry, catalogItems = [], business = {} }) {
    const [catalogSearch, setCatalogSearch] = useState('');
    const todayIso = new Date().toISOString().slice(0, 10);
    const defaultStart = inquiry.start_date || todayIso;

    const form = useForm({
        invoice_date: inquiry.invoice_date || (inquiry.created_at ? inquiry.created_at.slice(0, 10) : todayIso),
        due_date: inquiry.due_date || defaultStart,
        start_date: inquiry.start_date || '',
        duration_days: inquiry.duration_days ?? 1,
        payment_status: inquiry.payment_status || 'unpaid',
        customer_name: inquiry.customer_name || '',
        customer_phone: inquiry.customer_phone || '',
        customer_address: inquiry.customer_address || '',
        discount_amount: inquiry.discount_amount ?? 0,
        additional_fee_label: inquiry.additional_fee_label || '',
        additional_fee_amount: inquiry.additional_fee_amount ?? 0,
        dp_amount: inquiry.dp_amount ?? 0,
        payment_method: inquiry.payment_method || 'Transfer Bank',
        bank_account: inquiry.bank_account || BANK_ACCOUNTS[0],
        invoice_notes: inquiry.invoice_notes ?? '',
        items: (inquiry.items || []).map((it) => ({
            item_id: it.item_id || '',
            item_name_snapshot: it.item_name_snapshot || '',
            daily_price_snapshot: it.daily_price_snapshot ?? 0,
            quantity: it.quantity ?? 1,
            discount_percent: it.discount_percent ?? 0,
        })),
    });

    const durationDays = Math.max(1, Number(form.data.duration_days) || 1);
    const endDate = form.data.start_date ? addDaysToIso(form.data.start_date, durationDays) : '';

    const computedItems = form.data.items.map((it) => {
        const price = Math.max(0, Number(it.daily_price_snapshot) || 0);
        const qty = Math.max(1, Number(it.quantity) || 1);
        const discPct = Math.min(100, Math.max(0, Number(it.discount_percent) || 0));
        const amount = Math.round((price * qty * durationDays * (100 - discPct)) / 100);
        return { ...it, price, qty, discPct, amount };
    });

    const itemsSubtotal = computedItems.reduce((sum, it) => sum + it.amount, 0);
    const additionalFee = Math.max(0, Number(form.data.additional_fee_amount) || 0);
    const grossTotal = itemsSubtotal + additionalFee;
    const discount = Math.max(0, Number(form.data.discount_amount) || 0);
    const dp = Math.max(0, Number(form.data.dp_amount) || 0);
    const grandTotal = Math.max(0, grossTotal - discount);
    const totalDue = Math.max(0, grandTotal - dp);

    const statusObj = PAYMENT_STATUSES.find((s) => s.value === form.data.payment_status) || PAYMENT_STATUSES[0];

    const studioAddress =
        business.address && business.address !== 'Studio Alorent Camera'
            ? business.address
            : 'Jl Cipedes Atas no 87, RT 02, RW 01, Kel Sukarasa, Kec Sukasari, Bandung, Jawa Barat, Indonesia';

    const updateLineItem = (idx, patch) => {
        const next = form.data.items.map((row, i) => (i === idx ? { ...row, ...patch } : row));
        form.setData('items', next);
    };

    const handleSelectCatalogItem = (idx, itemId) => {
        if (!itemId) {
            updateLineItem(idx, { item_id: '' });
            return;
        }
        const found = catalogItems.find((c) => String(c.id) === String(itemId));
        if (found) {
            updateLineItem(idx, {
                item_id: found.id,
                item_name_snapshot: found.name,
                daily_price_snapshot: getEffectiveDailyPrice(found),
            });
        }
    };

    return (
        <div className="min-h-screen bg-brand-white py-8 px-4 print:bg-white print:p-0">
            <Head title={`Invoice ${inquiry.invoice_number || inquiry.inquiry_code}`} />

            <div className="max-w-4xl mx-auto space-y-6">
                {/* Action Bar (hidden on print) */}
                <div className="no-print flex flex-wrap items-center justify-between gap-3">
                    <Link
                        href="/admin/inquiries"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-black hover:text-brand-orange"
                    >
                        <ArrowLeft className="w-4 h-4" /> Kembali ke Riwayat Pesanan
                    </Link>
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-2 h-9 px-4 rounded-xl bg-brand-orange text-white text-xs font-semibold cursor-pointer"
                    >
                        <Printer className="w-4 h-4" /> Cetak / Simpan PDF
                    </button>
                </div>

                {/* Printable INVOICE Sheet */}
                <div className="bg-white border border-brand-pastel rounded-2xl p-8 sm:p-10 text-[#111827] space-y-6 print:border-0 print:rounded-none print:p-6">
                    {/* Header */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
                        <div className="sm:col-span-6 space-y-2">
                            <img
                                src="/images/logo/alorent-logo.png"
                                alt="Alorent Camera"
                                className="h-16 w-auto object-contain"
                            />
                            <span
                                className={`inline-block px-2.5 py-0.5 rounded-md border text-[10px] font-bold uppercase ${statusObj.badge}`}
                            >
                                {statusObj.label}
                            </span>
                        </div>

                        <div className="sm:col-span-6 space-y-2 text-xs">
                            <div className="flex items-baseline justify-between border-b border-[#111827] pb-1">
                                <span className="text-[11px] text-[#4B5563]">Page 1 of 1</span>
                                <span className="text-base font-bold tracking-tight">INVOICE</span>
                            </div>
                            <div className="space-y-0.5">
                                <div className="text-sm font-bold uppercase">{business.name || 'ALORENT CAMERA'}</div>
                                <p className="text-[11px] text-[#374151] leading-snug">{studioAddress}</p>
                            </div>
                            <div className="border-t border-[#D1D5DB] pt-1.5 grid grid-cols-12 gap-y-0.5 text-[11px] tabular-nums">
                                <span className="col-span-4 text-[#4B5563]">Invoice date:</span>
                                <span className="col-span-3">{formatShortDateId(form.data.invoice_date)}</span>
                                <span className="col-span-5 text-right font-semibold">
                                    No: {inquiry.invoice_number}
                                </span>
                                <span className="col-span-4 text-[#4B5563]">Due date:</span>
                                <span className="col-span-8">{formatShortDateId(form.data.due_date)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Customer Block */}
                    <div className="space-y-0.5 text-xs">
                        <div className="text-sm font-bold">{form.data.customer_name || '-'}</div>
                        <div className="tabular-nums text-[#374151]">+{form.data.customer_phone}</div>
                        {form.data.customer_address && (
                            <div className="text-[#374151]">{form.data.customer_address}</div>
                        )}
                    </div>

                    {/* Rental Summary */}
                    <div className="space-y-0.5 text-xs pt-1">
                        <div>
                            <span className="font-bold">ALORENT CAMERA</span>{' '}
                            {durationDays >= 3 && discount > 0 && (
                                <span className="text-[#6B7280]">· Promo Sewa 3 Hari Bayar 2 Hari</span>
                            )}
                        </div>
                        <div className="font-medium tabular-nums">
                            Sewa {durationDays} Hari (
                            {form.data.start_date
                                ? `${formatShortDateId(form.data.start_date)} – ${formatShortDateId(endDate)}`
                                : 'Jadwal Fleksibel'}
                            )
                        </div>
                    </div>

                    {/* Line Items Table */}
                    <table className="w-full text-left border-collapse text-xs">
                        <thead>
                            <tr className="border-b-2 border-[#111827] text-[11px] font-bold uppercase tracking-wide">
                                <th className="py-2 pr-3">DESCRIPTION</th>
                                <th className="py-2 px-2 text-right">PRICE</th>
                                <th className="py-2 px-2 text-center">QTY</th>
                                <th className="py-2 px-2 text-center">DAY</th>
                                <th className="py-2 px-2 text-center">DISCOUNT</th>
                                <th className="py-2 pl-2 text-right">AMOUNT</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E7EB]">
                            {computedItems.map((it, idx) => (
                                <tr key={idx}>
                                    <td className="py-2.5 pr-3">– {it.item_name_snapshot}</td>
                                    <td className="py-2.5 px-2 text-right tabular-nums">{formatIdrPlain(it.price)}</td>
                                    <td className="py-2.5 px-2 text-center tabular-nums">{it.qty} Pcs</td>
                                    <td className="py-2.5 px-2 text-center tabular-nums">{durationDays}</td>
                                    <td className="py-2.5 px-2 text-center tabular-nums">{it.discPct} %</td>
                                    <td className="py-2.5 pl-2 text-right font-medium tabular-nums">
                                        {formatIdrPlain(it.amount)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Totals */}
                    <div className="border-t-2 border-[#111827] pt-3 flex justify-end">
                        <div className="w-full sm:w-80 space-y-1 text-xs tabular-nums">
                            <div className="flex justify-between">
                                <span className="text-[#374151]">Subtotal Alat</span>
                                <span>{formatRupiah(itemsSubtotal)}</span>
                            </div>
                            {additionalFee > 0 && (
                                <div className="flex justify-between">
                                    <span className="text-[#374151]">
                                        {form.data.additional_fee_label || 'Biaya Tambahan'}
                                    </span>
                                    <span>{formatRupiah(additionalFee)}</span>
                                </div>
                            )}
                            <div className="flex justify-between">
                                <span className="text-[#374151]">Diskon</span>
                                <span>{discount > 0 ? `- ${formatRupiah(discount)}` : '0'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-[#374151]">DP / Uang Muka</span>
                                <span>{dp > 0 ? `- ${formatRupiah(dp)}` : '0'}</span>
                            </div>
                            <div className="flex justify-between pt-1.5 border-t border-[#E5E7EB] font-bold text-sm">
                                <span>TOTAL DUE (IDR)</span>
                                <span>{formatRupiah(totalDue)}</span>
                            </div>
                        </div>
                    </div>

                    {form.data.invoice_notes && (
                        <div className="text-xs text-[#374151]">
                            <strong>Catatan:</strong> {form.data.invoice_notes}
                        </div>
                    )}

                    {/* Payment Information Block */}
                    <div className="pt-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-start text-xs">
                        <div className="sm:col-span-5 border-t-4 border-[#CA4C12] pt-2.5 space-y-1.5">
                            <div className="font-bold uppercase tracking-wide">PAYMENT INFORMATION</div>
                            <div className="grid grid-cols-2 gap-y-1 text-[11px] tabular-nums">
                                <span className="text-[#4B5563]">Invoice number :</span>
                                <span className="font-semibold text-right">{inquiry.invoice_number}</span>
                                <span className="text-[#4B5563]">Metode :</span>
                                <span className="font-semibold text-right">{form.data.payment_method}</span>
                                <span className="text-[#4B5563]">Amount (IDR) :</span>
                                <span className="font-semibold text-right">{formatIdrPlain(totalDue)}</span>
                            </div>
                        </div>

                        <div className="sm:col-span-7 border-t-4 border-[#CA4C12] pt-2.5 space-y-1.5">
                            <div className="font-bold text-[#C23B00] text-[11px]">
                                Cantumkan nomor invoice pada berita transfer pembayaran!
                            </div>
                            <div className="text-[11px] space-y-0.5 tabular-nums">
                                <div className="font-semibold">{form.data.bank_account}</div>
                                {form.data.bank_account.includes('7940373152') && (
                                    <div className="text-[#4B5563]">Bank Code: 014 · SWIFT: CENAIDJAXXX</div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Footer (synced with active WhatsApp Admin) */}
                    <div className="pt-4 border-t border-[#D1D5DB] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6B7280] tabular-nums">
                        <span className="font-semibold">ALORENT CAMERA</span>
                        <div className="flex flex-wrap items-center gap-4">
                            <span className="inline-flex items-center gap-1">
                                <Mail className="w-3 h-3" /> alorentalcamera@gmail.com
                            </span>
                            <span className="inline-flex items-center gap-1">
                                <Phone className="w-3 h-3" /> +{business.whatsapp || '628139498943'}
                            </span>
                        </div>
                    </div>
                </div>

                {/* 5-Group Invoice Editor Form (hidden on print) */}
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.patch(`/admin/inquiries/${inquiry.id}/invoice`, { preserveScroll: true });
                    }}
                    className="no-print bg-white border border-brand-pastel rounded-2xl p-6 space-y-6"
                >
                    <div className="flex items-center justify-between border-b border-brand-pastel pb-3">
                        <h3 className="text-sm font-bold text-brand-black">Pengeditan Invoice</h3>
                        {Object.keys(form.errors).length > 0 && (
                            <span className="text-xs font-semibold text-[#DC2626]">
                                {Object.values(form.errors)[0]}
                            </span>
                        )}
                    </div>

                    {/* 1. Identitas & Jadwal */}
                    <div className="space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-brand-orange">
                            1. Identitas &amp; Jadwal Invoice
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                            <div>
                                <label className="block text-xs font-semibold mb-1">Tanggal Invoice</label>
                                <input
                                    type="date"
                                    value={form.data.invoice_date}
                                    onChange={(e) => form.setData('invoice_date', e.target.value)}
                                    className="w-full h-9 px-2.5 text-xs border border-brand-pastel rounded-xl tabular-nums"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">Jatuh Tempo</label>
                                <input
                                    type="date"
                                    value={form.data.due_date}
                                    onChange={(e) => form.setData('due_date', e.target.value)}
                                    className="w-full h-9 px-2.5 text-xs border border-brand-pastel rounded-xl tabular-nums"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">Mulai Sewa</label>
                                <input
                                    type="date"
                                    value={form.data.start_date}
                                    onChange={(e) => form.setData('start_date', e.target.value)}
                                    className="w-full h-9 px-2.5 text-xs border border-brand-pastel rounded-xl tabular-nums"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">
                                    Akhir Sewa <span className="text-brand-black/55 font-normal">({durationDays} hari)</span>
                                </label>
                                <input
                                    type="date"
                                    value={endDate}
                                    disabled={!form.data.start_date}
                                    onChange={(e) => {
                                        const diff = diffDaysIso(form.data.start_date, e.target.value);
                                        if (diff !== null) form.setData('duration_days', Math.max(1, diff));
                                    }}
                                    className="w-full h-9 px-2.5 text-xs border border-brand-pastel rounded-xl tabular-nums disabled:opacity-50"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">Status Pembayaran</label>
                                <select
                                    value={form.data.payment_status}
                                    onChange={(e) => form.setData('payment_status', e.target.value)}
                                    className="w-full h-9 px-2.5 text-xs border border-brand-pastel rounded-xl"
                                >
                                    {PAYMENT_STATUSES.map((s) => (
                                        <option key={s.value} value={s.value}>
                                            {s.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* 2. Data Penyewa */}
                    <div className="space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-brand-orange">2. Data Penyewa</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                                <label className="block text-xs font-semibold mb-1">Nama Penyewa / Perusahaan *</label>
                                <input
                                    type="text"
                                    required
                                    value={form.data.customer_name}
                                    onChange={(e) => form.setData('customer_name', e.target.value)}
                                    className="w-full h-9 px-3 text-xs border border-brand-pastel rounded-xl"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">No. WhatsApp *</label>
                                <input
                                    type="text"
                                    required
                                    value={form.data.customer_phone}
                                    onChange={(e) => form.setData('customer_phone', e.target.value)}
                                    className="w-full h-9 px-3 text-xs border border-brand-pastel rounded-xl tabular-nums"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">Alamat Penyewa</label>
                                <input
                                    type="text"
                                    value={form.data.customer_address}
                                    onChange={(e) => form.setData('customer_address', e.target.value)}
                                    placeholder="Bandung, Jawa Barat"
                                    className="w-full h-9 px-3 text-xs border border-brand-pastel rounded-xl"
                                />
                            </div>
                        </div>
                    </div>

                    {/* 3. Item & Rincian Sewa */}
                    <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-brand-orange">
                                3. Item &amp; Rincian Sewa
                            </h4>
                            <div className="flex items-center gap-2">
                                <div className="relative">
                                    <Search className="w-3.5 h-3.5 text-brand-black/45 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                    <input
                                        type="search"
                                        value={catalogSearch}
                                        onChange={(e) => setCatalogSearch(e.target.value)}
                                        placeholder="Cari & tambah item..."
                                        className="h-8 w-48 sm:w-60 pl-8 pr-7 text-xs border border-brand-pastel rounded-xl bg-white focus:outline-none focus:border-brand-orange"
                                    />
                                    {catalogSearch && (
                                        <button
                                            type="button"
                                            onClick={() => setCatalogSearch('')}
                                            aria-label="Reset pencarian item"
                                            className="absolute right-2 top-1/2 -translate-y-1/2 text-brand-black/45 hover:text-brand-black cursor-pointer"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() =>
                                        form.setData('items', [
                                            ...form.data.items,
                                            {
                                                item_id: '',
                                                item_name_snapshot: '',
                                                daily_price_snapshot: 0,
                                                quantity: 1,
                                                discount_percent: 0,
                                            },
                                        ])
                                    }
                                    className="inline-flex items-center gap-1 h-8 px-3 rounded-xl border border-brand-pastel text-xs font-semibold hover:border-brand-orange cursor-pointer"
                                >
                                    <Plus className="w-3.5 h-3.5" /> Tambah Item
                                </button>
                            </div>
                        </div>

                        {catalogSearch.trim() !== '' && (
                            <div className="rounded-xl border border-brand-pastel bg-brand-white p-2 max-h-44 overflow-y-auto space-y-1">
                                {(() => {
                                    const q = catalogSearch.trim().toLowerCase();
                                    const matches = catalogItems.filter((c) => c.name.toLowerCase().includes(q));
                                    if (matches.length === 0) {
                                        return (
                                            <p className="text-xs text-brand-black/60 px-2 py-1.5">
                                                Tidak ada item katalog yang cocok dengan "{catalogSearch}".
                                            </p>
                                        );
                                    }
                                    return matches.slice(0, 12).map((c) => (
                                        <button
                                            key={c.id}
                                            type="button"
                                            onClick={() => {
                                                form.setData('items', [
                                                    ...form.data.items,
                                                    {
                                                        item_id: c.id,
                                                        item_name_snapshot: c.name,
                                                        daily_price_snapshot: getEffectiveDailyPrice(c),
                                                        quantity: 1,
                                                        discount_percent: 0,
                                                    },
                                                ]);
                                                setCatalogSearch('');
                                            }}
                                            className="w-full flex items-center justify-between gap-3 px-2.5 py-1.5 rounded-lg bg-white hover:bg-brand-orange/5 border border-transparent hover:border-brand-orange/40 text-left text-xs cursor-pointer"
                                        >
                                            <span className="font-semibold text-brand-black truncate">{c.name}</span>
                                            <span className="shrink-0 font-bold text-brand-orange tabular-nums">
                                                + {formatRupiah(getEffectiveDailyPrice(c))}/hari
                                            </span>
                                        </button>
                                    ));
                                })()}
                            </div>
                        )}

                        <div className="space-y-2">
                            {form.data.items.map((it, idx) => (
                                <div
                                    key={idx}
                                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end p-3 rounded-xl bg-brand-white border border-brand-pastel"
                                >
                                    <div className="sm:col-span-3">
                                        <label className="block text-[10px] font-semibold mb-1">Pilih Katalog (Opsional)</label>
                                        <select
                                            value={it.item_id || ''}
                                            onChange={(e) => handleSelectCatalogItem(idx, e.target.value)}
                                            className="w-full h-8 px-2 text-xs border border-brand-pastel rounded-lg bg-white"
                                        >
                                            <option value="">-- Custom Item --</option>
                                            {catalogItems.map((c) => (
                                                <option key={c.id} value={c.id}>
                                                    {c.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="sm:col-span-4">
                                        <label className="block text-[10px] font-semibold mb-1">Deskripsi Unit *</label>
                                        <input
                                            type="text"
                                            required
                                            value={it.item_name_snapshot}
                                            onChange={(e) =>
                                                updateLineItem(idx, { item_name_snapshot: e.target.value })
                                            }
                                            className="w-full h-8 px-2.5 text-xs border border-brand-pastel rounded-lg bg-white"
                                        />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="block text-[10px] font-semibold mb-1">Harga/Hari</label>
                                        <input
                                            type="number"
                                            min={0}
                                            required
                                            value={it.daily_price_snapshot}
                                            onChange={(e) =>
                                                updateLineItem(idx, { daily_price_snapshot: e.target.value })
                                            }
                                            className="w-full h-8 px-2 text-xs border border-brand-pastel rounded-lg bg-white tabular-nums"
                                        />
                                    </div>
                                    <div className="sm:col-span-1">
                                        <label className="block text-[10px] font-semibold mb-1">Qty</label>
                                        <input
                                            type="number"
                                            min={1}
                                            required
                                            value={it.quantity}
                                            onChange={(e) => updateLineItem(idx, { quantity: e.target.value })}
                                            className="w-full h-8 px-2 text-xs border border-brand-pastel rounded-lg bg-white tabular-nums"
                                        />
                                    </div>
                                    <div className="sm:col-span-1">
                                        <label className="block text-[10px] font-semibold mb-1">Disk %</label>
                                        <input
                                            type="number"
                                            min={0}
                                            max={100}
                                            value={it.discount_percent}
                                            onChange={(e) => updateLineItem(idx, { discount_percent: e.target.value })}
                                            className="w-full h-8 px-2 text-xs border border-brand-pastel rounded-lg bg-white tabular-nums"
                                        />
                                    </div>
                                    <div className="sm:col-span-1 flex justify-end">
                                        {form.data.items.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    form.setData(
                                                        'items',
                                                        form.data.items.filter((_, i) => i !== idx)
                                                    )
                                                }
                                                className="h-8 px-2 rounded-lg text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                                                aria-label="Hapus item"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* 4. Ringkasan Biaya */}
                    <div className="space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-brand-orange">
                            4. Ringkasan Biaya
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                            <div>
                                <label className="block text-xs font-semibold mb-1">Label Biaya Tambahan</label>
                                <input
                                    type="text"
                                    value={form.data.additional_fee_label}
                                    onChange={(e) => form.setData('additional_fee_label', e.target.value)}
                                    placeholder="Ongkir / Kru / Denda"
                                    className="w-full h-9 px-3 text-xs border border-brand-pastel rounded-xl"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">Nominal Biaya Tambahan</label>
                                <input
                                    type="number"
                                    min={0}
                                    value={form.data.additional_fee_amount}
                                    onChange={(e) => form.setData('additional_fee_amount', e.target.value)}
                                    className="w-full h-9 px-3 text-xs border border-brand-pastel rounded-xl tabular-nums"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">Diskon Global (Rp)</label>
                                <input
                                    type="number"
                                    min={0}
                                    value={form.data.discount_amount}
                                    onChange={(e) => form.setData('discount_amount', e.target.value)}
                                    className="w-full h-9 px-3 text-xs border border-brand-pastel rounded-xl tabular-nums"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">DP / Uang Muka (Rp)</label>
                                <input
                                    type="number"
                                    min={0}
                                    value={form.data.dp_amount}
                                    onChange={(e) => form.setData('dp_amount', e.target.value)}
                                    className="w-full h-9 px-3 text-xs border border-brand-pastel rounded-xl tabular-nums"
                                />
                            </div>
                        </div>
                    </div>

                    {/* 5. Informasi Pembayaran & Catatan */}
                    <div className="space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-brand-orange">
                            5. Informasi Pembayaran &amp; Catatan
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                                <label className="block text-xs font-semibold mb-1">Metode Pembayaran</label>
                                <select
                                    value={form.data.payment_method}
                                    onChange={(e) => form.setData('payment_method', e.target.value)}
                                    className="w-full h-9 px-2.5 text-xs border border-brand-pastel rounded-xl"
                                >
                                    {PAYMENT_METHODS.map((m) => (
                                        <option key={m} value={m}>
                                            {m}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">Rekening Tujuan</label>
                                <select
                                    value={form.data.bank_account}
                                    onChange={(e) => form.setData('bank_account', e.target.value)}
                                    className="w-full h-9 px-2.5 text-xs border border-brand-pastel rounded-xl"
                                >
                                    {BANK_ACCOUNTS.map((b) => (
                                        <option key={b} value={b}>
                                            {b}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">Catatan Invoice</label>
                                <input
                                    type="text"
                                    value={form.data.invoice_notes}
                                    onChange={(e) => form.setData('invoice_notes', e.target.value)}
                                    placeholder="Pelunasan saat pickup di studio."
                                    className="w-full h-9 px-3 text-xs border border-brand-pastel rounded-xl"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end pt-2 border-t border-brand-pastel">
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="h-10 px-5 rounded-xl bg-brand-orange hover:bg-brand-orange-hover text-white text-xs font-semibold cursor-pointer"
                        >
                            {form.processing ? 'Menyimpan...' : 'Simpan Rincian Invoice'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
