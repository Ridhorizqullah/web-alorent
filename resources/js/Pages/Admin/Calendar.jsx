import { Link, router, useForm } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, FileText, Plus, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import AdminLayout from '../../Layouts/AdminLayout';

const MONTHS_ID = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const STATUS_BADGES = {
    contacted: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
    confirmed: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
    ongoing: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]',
    completed: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
    cancelled: 'bg-[#F3F4F6] text-[#4B5563] border-[#E5E7EB]',
};

export default function Calendar({ month, events = [], stats = {} }) {
    const [selectedDate, setSelectedDate] = useState(() => new Intl.DateTimeFormat('en-CA').format(new Date()));
    const [modalOpen, setModalOpen] = useState(false);

    const form = useForm({
        customer_name: '',
        customer_phone: '',
        item_summary: '',
        start_date: selectedDate,
        end_date: selectedDate,
        notes: '',
    });

    const [year, mon] = month.split('-').map(Number);
    const monthLabel = `${MONTHS_ID[mon - 1] || month} ${year}`;
    const daysInMonth = new Date(year, mon, 0).getDate();
    const firstWeekday = new Date(year, mon - 1, 1).getDay();

    const changeMonth = (delta) => {
        const d = new Date(year, mon - 1 + delta, 1);
        const nextMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        router.get('/admin/calendar', { month: nextMonth }, { preserveState: true });
    };

    const eventsByDate = useMemo(() => {
        const map = {};
        for (let day = 1; day <= daysInMonth; day++) {
            const iso = `${month}-${String(day).padStart(2, '0')}`;
            map[iso] = events.filter((ev) => ev.start_date <= iso && ev.end_date >= iso);
        }
        return map;
    }, [events, month, daysInMonth]);

    const dayEvents = events.filter((ev) => ev.start_date <= selectedDate && ev.end_date >= selectedDate);

    return (
        <AdminLayout title="Kalender Penyewaan — Panel Admin" active="calendar" stats={stats}>
            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => changeMonth(-1)}
                            aria-label="Bulan sebelumnya"
                            className="w-8 h-8 rounded-lg border border-brand-pastel bg-white flex items-center justify-center cursor-pointer"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <h2 className="text-base font-bold px-2 min-w-[140px] text-center">{monthLabel}</h2>
                        <button
                            type="button"
                            onClick={() => changeMonth(1)}
                            aria-label="Bulan berikutnya"
                            className="w-8 h-8 rounded-lg border border-brand-pastel bg-white flex items-center justify-center cursor-pointer"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            form.setData({ ...form.data, start_date: selectedDate, end_date: selectedDate });
                            setModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-brand-orange text-white text-xs font-semibold cursor-pointer"
                    >
                        <Plus className="w-4 h-4" /> Tambah Jadwal Manual
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <div className="lg:col-span-8 bg-white border border-brand-pastel rounded-2xl p-4">
                        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-brand-black/65 pb-2">
                            {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((d) => (
                                <div key={d}>{d}</div>
                            ))}
                        </div>
                        <div className="grid grid-cols-7 gap-1.5">
                            {Array.from({ length: firstWeekday }).map((_, i) => (
                                <div key={`empty-${i}`} className="h-20 rounded-lg bg-brand-white/40" />
                            ))}
                            {Array.from({ length: daysInMonth }, (_, idx) => {
                                const day = idx + 1;
                                const iso = `${month}-${String(day).padStart(2, '0')}`;
                                const list = eventsByDate[iso] || [];
                                const isSelected = iso === selectedDate;
                                return (
                                    <button
                                        key={iso}
                                        type="button"
                                        onClick={() => setSelectedDate(iso)}
                                        className={`h-20 p-1.5 rounded-lg border text-left flex flex-col justify-between cursor-pointer transition-colors ${
                                            isSelected
                                                ? 'border-brand-orange bg-brand-orange/5'
                                                : 'border-brand-pastel/80 bg-white hover:border-brand-orange/60'
                                        }`}
                                    >
                                        <span className="text-xs font-bold tabular-nums">{day}</span>
                                        {list.length > 0 && (
                                            <span className="px-1.5 py-0.5 rounded bg-[#ECFDF5] text-[#059669] text-[10px] font-bold tabular-nums">
                                                {list.length} sewa
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="lg:col-span-4 bg-white border border-brand-pastel rounded-2xl p-4 space-y-3">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-brand-black tabular-nums">
                            Jadwal Aktif · {selectedDate} · {dayEvents.length} <span className="normal-case">unit</span>
                        </h3>
                        {dayEvents.length === 0 ? (
                            <p className="text-xs text-brand-black/65 py-4">Tidak ada unit keluar pada tanggal ini.</p>
                        ) : (
                            <div className="space-y-2.5">
                                {dayEvents.map((ev) => (
                                    <div key={ev.id} className="p-3 rounded-xl border border-brand-pastel bg-brand-white space-y-1.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-bold">{ev.customer_name}</span>
                                            {ev.source === 'manual' ? (
                                                <select
                                                    value={ev.status}
                                                    onChange={(e) =>
                                                        router.patch(
                                                            `/admin/schedules/${ev.schedule_id}`,
                                                            { status: e.target.value },
                                                            { preserveScroll: true }
                                                        )
                                                    }
                                                    className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded border cursor-pointer ${
                                                        STATUS_BADGES[ev.status] || STATUS_BADGES.confirmed
                                                    }`}
                                                >
                                                    <option value="confirmed">Confirmed</option>
                                                    <option value="ongoing">Ongoing</option>
                                                    <option value="completed">Completed</option>
                                                    <option value="cancelled">Cancelled</option>
                                                </select>
                                            ) : (
                                                <span
                                                    className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded border ${
                                                        STATUS_BADGES[ev.status] || 'bg-white border-brand-pastel'
                                                    }`}
                                                >
                                                    {ev.status}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-brand-black/80">{ev.item_summary}</p>
                                        <p className="text-[11px] text-brand-black/65 tabular-nums">
                                            Mulai {ev.start_date} · Selesai {ev.end_date}
                                        </p>
                                        <div className="pt-1 flex items-center justify-end gap-2">
                                            {ev.source === 'inquiry' && ev.inquiry_id && (
                                                <Link
                                                    href={`/admin/inquiries/${ev.inquiry_id}/invoice`}
                                                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-orange hover:underline"
                                                >
                                                    <FileText className="w-3 h-3" /> Lihat Invoice
                                                </Link>
                                            )}
                                            {ev.source === 'manual' && (
                                                <button
                                                    type="button"
                                                    onClick={() => router.delete(`/admin/schedules/${ev.schedule_id}`)}
                                                    className="inline-flex items-center gap-1 text-[11px] text-[#DC2626] cursor-pointer"
                                                >
                                                    <Trash2 className="w-3 h-3" /> Hapus
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        <div className="pt-2 border-t border-brand-pastel/80">
                            <Link
                                href="/admin/inquiries"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-orange hover:underline"
                            >
                                Cek Riwayat Pesanan WA (booking baru di-follow up) →
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            form.post('/admin/schedules', { onSuccess: () => setModalOpen(false) });
                        }}
                        className="bg-white border border-brand-pastel rounded-2xl w-full max-w-md p-6 space-y-3.5"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-bold">Tambah Jadwal Sewa Manual</h3>
                            <button type="button" onClick={() => setModalOpen(false)} className="cursor-pointer">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Nama Penyewa *</label>
                            <input
                                type="text"
                                required
                                value={form.data.customer_name}
                                onChange={(e) => form.setData('customer_name', e.target.value)}
                                className="w-full h-9 px-2.5 text-sm border border-brand-pastel rounded-xl"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">No. WA</label>
                            <input
                                type="text"
                                value={form.data.customer_phone}
                                onChange={(e) => form.setData('customer_phone', e.target.value)}
                                className="w-full h-9 px-2.5 text-sm border border-brand-pastel rounded-xl"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold mb-1">Unit Disewa *</label>
                            <input
                                type="text"
                                required
                                value={form.data.item_summary}
                                onChange={(e) => form.setData('item_summary', e.target.value)}
                                placeholder="Sony A6700 x1, Sigma 18-50mm x1"
                                className="w-full h-9 px-2.5 text-sm border border-brand-pastel rounded-xl"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold mb-1">Tanggal Mulai *</label>
                                <input
                                    type="date"
                                    required
                                    value={form.data.start_date}
                                    onChange={(e) => form.setData('start_date', e.target.value)}
                                    className="w-full h-9 px-2.5 text-sm border border-brand-pastel rounded-xl"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">Tanggal Selesai *</label>
                                <input
                                    type="date"
                                    required
                                    value={form.data.end_date}
                                    onChange={(e) => form.setData('end_date', e.target.value)}
                                    className="w-full h-9 px-2.5 text-sm border border-brand-pastel rounded-xl"
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="h-9 px-4 rounded-xl border border-brand-pastel text-xs font-semibold cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="h-9 px-4 rounded-xl bg-brand-orange text-white text-xs font-semibold cursor-pointer"
                            >
                                Simpan Jadwal
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </AdminLayout>
    );
}
