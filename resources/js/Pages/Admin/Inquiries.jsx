import { Link, router } from '@inertiajs/react';
import { FileText, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import AdminLayout from '../../Layouts/AdminLayout';
import { addDaysToIso, formatRupiah, normalizeWaPhone } from '../../lib/format';

const LIMIT_LISTS = [10, 25, 50, 100];

const TABS = [
    { key: 'active', label: 'Aktif / Perlu Follow Up' },
    { key: 'archive', label: 'Selesai / Arsip' },
    { key: 'all', label: 'Semua' },
];

export default function Inquiries({ inquiries = [], filters = {}, stats = {} }) {
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);

    const activeTab = filters.tab || 'active';
    const activeMonth = filters.month || 'all';
    const todayIso = new Intl.DateTimeFormat('en-CA').format(new Date());
    const tomorrowIso = addDaysToIso(todayIso, 1);

    const applyServerFilter = (next) => {
        router.get(
            '/admin/inquiries',
            {
                tab: next.tab ?? activeTab,
                month: next.month ?? activeMonth,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const filteredInquiries = inquiries.filter((inq) => {
        if (statusFilter !== 'all' && inq.status !== statusFilter) {
            return false;
        }
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
            (inq.inquiry_code || '').toLowerCase().includes(q) ||
            (inq.customer_name || '').toLowerCase().includes(q) ||
            (inq.customer_phone || '').toLowerCase().includes(q)
        );
    });

    const totalPages = Math.max(1, Math.ceil(filteredInquiries.length / limit));
    const safePage = Math.min(page, totalPages);
    const paginatedInquiries = filteredInquiries.slice((safePage - 1) * limit, safePage * limit);

    return (
        <AdminLayout title="Riwayat Pesanan WA — Panel Admin" active="inquiries" stats={stats}>
            <div className="space-y-4">
                {/* Active vs Archive Tabs */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-pastel pb-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                        {TABS.map((t) => (
                            <button
                                key={t.key}
                                type="button"
                                onClick={() => {
                                    setPage(1);
                                    applyServerFilter({ tab: t.key });
                                }}
                                className={`h-8 px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                                    activeTab === t.key
                                        ? 'bg-brand-orange text-white'
                                        : 'bg-white border border-brand-pastel text-brand-black hover:border-brand-orange'
                                }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-2">
                        <select
                            value={activeMonth === 'all' || activeMonth === '30d' ? activeMonth : 'custom'}
                            onChange={(e) => {
                                const val = e.target.value;
                                if (val === 'custom') {
                                    applyServerFilter({ month: todayIso.slice(0, 7) });
                                } else {
                                    applyServerFilter({ month: val });
                                }
                            }}
                            className="h-8 px-2.5 text-xs font-semibold bg-white border border-brand-pastel rounded-lg text-brand-black cursor-pointer"
                        >
                            <option value="all">Semua Waktu</option>
                            <option value="30d">30 Hari Terakhir</option>
                            <option value="custom">Pilih Bulan...</option>
                        </select>
                        {activeMonth !== 'all' && activeMonth !== '30d' && (
                            <input
                                type="month"
                                value={activeMonth}
                                onChange={(e) => applyServerFilter({ month: e.target.value || 'all' })}
                                className="h-8 px-2 text-xs font-semibold bg-white border border-brand-pastel rounded-lg tabular-nums"
                            />
                        )}
                    </div>
                </div>

                {/* Search & Local Status Filter */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            placeholder="Cari kode ALR, nama, atau no. WA..."
                            className="h-10 px-3 text-sm bg-white border border-brand-pastel rounded-md w-64 focus:outline-none focus:border-brand-orange"
                        />
                        <select
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setPage(1);
                            }}
                            className="h-10 px-3 text-xs font-semibold bg-white border border-brand-pastel rounded-md text-brand-black focus:outline-none focus:border-brand-orange cursor-pointer"
                        >
                            <option value="all">Semua Status</option>
                            <option value="pending">Pending</option>
                            <option value="contacted">Contacted</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>
                    <span className="text-xs text-brand-black/65 tabular-nums">
                        {filteredInquiries.length} / {inquiries.length} pesanan
                    </span>
                </div>

                <div className="bg-white border border-brand-pastel rounded-lg overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-brand-white border-b border-brand-pastel text-[11px] font-bold uppercase tracking-wider text-brand-black/70">
                                <th className="py-3 px-4">Kode</th>
                                <th className="py-3 px-4">Pelanggan</th>
                                <th className="py-3 px-4">Alat &amp; Durasi</th>
                                <th className="py-3 px-4">Estimasi</th>
                                <th className="py-3 px-4">Status</th>
                                <th className="py-3 px-4 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-pastel text-sm">
                            {paginatedInquiries.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="py-10 text-center text-xs text-brand-black/65">
                                        Belum ada pesanan WhatsApp yang sesuai filter.
                                    </td>
                                </tr>
                            ) : (
                                paginatedInquiries.map((inq) => {
                                    const canFollowUp = ['pending', 'contacted', 'confirmed'].includes(inq.status);
                                    const endIso = inq.start_date
                                        ? addDaysToIso(inq.start_date, Math.max(0, (inq.duration_days || 1) - 1))
                                        : '';
                                    const isUpcomingPickup =
                                        inq.status === 'confirmed' &&
                                        (inq.start_date === todayIso || inq.start_date === tomorrowIso);
                                    const isDueReturn =
                                        inq.status === 'confirmed' && (endIso === todayIso || endIso === tomorrowIso);

                                    return (
                                        <tr key={inq.id}>
                                            <td className="py-3 px-4 font-semibold text-xs tabular-nums">
                                                <div>{inq.inquiry_code}</div>
                                                {isUpcomingPickup && (
                                                    <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-[#FFFBEB] text-[#B45309] text-[10px] font-bold">
                                                        H-1 / Pickup
                                                    </span>
                                                )}
                                                {isDueReturn && !isUpcomingPickup && (
                                                    <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-[#FEF2F2] text-[#DC2626] text-[10px] font-bold">
                                                        Jatuh Tempo Return
                                                    </span>
                                                )}
                                            </td>
                                            <td className="py-3 px-4">
                                                <div className="font-semibold text-xs">{inq.customer_name}</div>
                                                <div className="text-xs text-brand-black/65 tabular-nums">
                                                    +{inq.customer_phone}
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 text-xs">
                                                <div className="font-medium">
                                                    {inq.items
                                                        ?.map((i) => `${i.item_name_snapshot} (x${i.quantity})`)
                                                        .join(', ')}
                                                </div>
                                                <div className="text-brand-black/65 tabular-nums">
                                                    {inq.duration_days} hari
                                                    {inq.start_date ? ` · Mulai ${inq.start_date}` : ''}
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 font-bold tabular-nums text-xs">
                                                {formatRupiah(inq.estimated_total)}
                                            </td>
                                            <td className="py-3 px-4">
                                                <select
                                                    value={inq.status}
                                                    onChange={(e) =>
                                                        router.patch(`/admin/inquiries/${inq.id}/status`, {
                                                            status: e.target.value,
                                                        })
                                                    }
                                                    className="h-8 px-2 text-xs font-semibold border border-brand-pastel rounded bg-brand-white"
                                                >
                                                    <option value="pending">Pending</option>
                                                    <option value="contacted">Contacted</option>
                                                    <option value="confirmed">Confirmed</option>
                                                    <option value="completed">Completed</option>
                                                    <option value="cancelled">Cancelled</option>
                                                </select>
                                            </td>
                                            <td className="py-3 px-4 text-right space-x-2">
                                                <Link
                                                    href={`/admin/inquiries/${inq.id}/invoice`}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-brand-pastel bg-white hover:border-brand-orange text-brand-black text-xs font-semibold"
                                                >
                                                    <FileText className="w-3.5 h-3.5" /> Invoice
                                                </Link>
                                                {canFollowUp && (
                                                    <a
                                                        href={`https://wa.me/${normalizeWaPhone(inq.customer_phone)}?text=${encodeURIComponent(
                                                            `Halo ${inq.customer_name}, kami dari Admin Alorent menindaklanjuti pesanan ${inq.inquiry_code}.`
                                                        )}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#16A34A] text-white text-xs font-semibold"
                                                    >
                                                        <MessageCircle className="w-3.5 h-3.5" /> Chat WA
                                                    </a>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>

                    {filteredInquiries.length > 0 && (
                        <div className="bg-brand-white border-t border-brand-pastel px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex flex-wrap items-center gap-3">
                                <div className="flex items-center gap-2">
                                    <label htmlFor="inquiry-limit" className="text-xs font-semibold text-brand-black">
                                        Limit
                                    </label>
                                    <select
                                        id="inquiry-limit"
                                        value={limit}
                                        onChange={(e) => {
                                            setLimit(Number(e.target.value));
                                            setPage(1);
                                        }}
                                        className="h-8 px-2 text-xs font-semibold bg-white border border-brand-pastel rounded text-brand-black focus:outline-none focus:border-brand-orange cursor-pointer tabular-nums"
                                    >
                                        {LIMIT_LISTS.map((val) => (
                                            <option key={val} value={val}>
                                                {val}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <span className="text-xs text-brand-black/70 tabular-nums">
                                    Menampilkan {filteredInquiries.length === 0 ? 0 : (safePage - 1) * limit + 1}–
                                    {Math.min(safePage * limit, filteredInquiries.length)} dari {filteredInquiries.length}{' '}
                                    pesanan
                                </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    disabled={safePage <= 1}
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    className="h-8 px-2.5 rounded border border-brand-pastel bg-white text-xs font-semibold text-brand-black disabled:opacity-40 cursor-pointer"
                                >
                                    Prev
                                </button>
                                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                                    <button
                                        key={pageNum}
                                        type="button"
                                        onClick={() => setPage(pageNum)}
                                        className={`h-8 min-w-[32px] px-2 rounded text-xs font-semibold tabular-nums cursor-pointer ${
                                            pageNum === safePage
                                                ? 'bg-brand-orange text-white'
                                                : 'bg-white border border-brand-pastel text-brand-black hover:border-brand-orange'
                                        }`}
                                    >
                                        {pageNum}
                                    </button>
                                ))}
                                <button
                                    type="button"
                                    disabled={safePage >= totalPages}
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    className="h-8 px-2.5 rounded border border-brand-pastel bg-white text-xs font-semibold text-brand-black disabled:opacity-40 cursor-pointer"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
