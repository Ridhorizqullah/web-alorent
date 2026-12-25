import { router } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import { formatRupiah } from '../../lib/format';

const RANGES = [
    { key: '7d', label: '7 Hari' },
    { key: '30d', label: '30 Hari' },
    { key: 'month', label: 'Bulan Ini' },
    { key: 'all', label: 'Semua' },
];

export default function Analytics({
    range = '30d',
    summary = {},
    topItems = [],
    monthlyTrend = [],
    dailyUtilization = [],
    statusFunnel = {},
    stats = {},
}) {
    const maxDays = Math.max(1, ...topItems.map((it) => Number(it.rental_days) || 0));
    const totalSummaryRevenue = Math.max(1, Number(summary.total_revenue) || 0);

    // Monthly Bar + Line Combo scales
    const maxMonthRev = Math.max(1, ...monthlyTrend.map((m) => Number(m.revenue) || 0));
    const maxMonthBookings = Math.max(1, ...monthlyTrend.map((m) => Number(m.bookings) || 0));
    const chartW = 520;
    const chartH = 160;
    const padX = 28;
    const padY = 18;
    const plotW = chartW - padX * 2;
    const plotH = chartH - padY * 2;
    const stepX = monthlyTrend.length > 0 ? plotW / monthlyTrend.length : plotW;

    const linePoints = monthlyTrend
        .map((m, idx) => {
            const x = padX + idx * stepX + stepX / 2;
            const y = padY + plotH - ((Number(m.bookings) || 0) / maxMonthBookings) * plotH;
            return `${x},${y}`;
        })
        .join(' ');

    // Funnel Status Pesanan
    const funnelItems = [
        { key: 'pending', label: 'Pending', count: Number(statusFunnel.pending) || 0, color: '#F59E0B' },
        { key: 'confirmed', label: 'Confirmed', count: Number(statusFunnel.confirmed) || 0, color: '#CA4C12' },
        { key: 'completed', label: 'Completed', count: Number(statusFunnel.completed) || 0, color: '#059669' },
        { key: 'cancelled', label: 'Cancelled', count: Number(statusFunnel.cancelled) || 0, color: '#9CA3AF' },
    ];
    const funnelTotal = Math.max(
        1,
        funnelItems.reduce((acc, item) => acc + item.count, 0)
    );
    const hasFunnelData = funnelItems.some((item) => item.count > 0);

    const utilColor = (pct) => {
        if (pct === 0) return 'bg-brand-white text-brand-black/50 border-brand-pastel/70';
        if (pct < 35) return 'bg-[#FFEDD5] text-[#9A3412] border-[#FED7AA]';
        if (pct < 70) return 'bg-[#FB923C] text-white border-[#F97316]';
        return 'bg-brand-orange text-white border-brand-orange';
    };

    return (
        <AdminLayout title="Analytics Penyewaan — Panel Admin" active="analytics" stats={stats}>
            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-base font-bold text-brand-black">Analytics Produk Terlaris</h2>
                        <p className="text-xs text-brand-black/65">
                            Dihitung dari pesanan WA berstatus Confirmed &amp; Completed.
                        </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                        {RANGES.map((r) => (
                            <button
                                key={r.key}
                                type="button"
                                onClick={() => router.get('/admin/analytics', { range: r.key }, { preserveState: true })}
                                className={`h-8 px-3 rounded-md text-xs font-semibold cursor-pointer ${
                                    range === r.key
                                        ? 'bg-brand-orange text-white'
                                        : 'bg-white border border-brand-pastel text-brand-black hover:border-brand-orange'
                                }`}
                            >
                                {r.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white border border-brand-pastel rounded-lg p-4">
                        <div className="text-xs text-brand-black/65 font-medium">Pesanan Deal</div>
                        <div className="text-2xl font-bold tabular-nums mt-1">{summary.total_deals ?? 0}</div>
                    </div>
                    <div className="bg-white border border-brand-pastel rounded-lg p-4">
                        <div className="text-xs text-brand-black/65 font-medium">Total Unit Keluar</div>
                        <div className="text-2xl font-bold tabular-nums mt-1 text-[#059669]">
                            {summary.total_units_rented ?? 0}
                        </div>
                    </div>
                    <div className="bg-white border border-brand-pastel rounded-lg p-4">
                        <div className="text-xs text-brand-black/65 font-medium">Estimasi Omzet</div>
                        <div className="text-2xl font-bold tabular-nums mt-1 text-brand-orange">
                            {formatRupiah(summary.total_revenue ?? 0)}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    {/* 1. Revenue & Volume Bulanan (Bar + Line Combo) */}
                    <div className="lg:col-span-7 bg-white border border-brand-pastel rounded-lg p-4 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                            <div>
                                <h3 className="text-xs font-bold uppercase tracking-wider text-brand-black">
                                    Revenue &amp; Volume Bulanan
                                </h3>
                                <p className="text-[11px] text-brand-black/60">
                                    Omzet (bar) &amp; jumlah booking deal (garis) 6 bulan terakhir.
                                </p>
                            </div>
                            <div className="flex items-center gap-3 text-[11px] font-semibold">
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="w-2.5 h-2.5 rounded-xs bg-brand-orange" /> Omzet
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="w-2.5 h-0.5 bg-brand-black" /> Booking
                                </span>
                            </div>
                        </div>

                        {monthlyTrend.length === 0 ? (
                            <p className="text-xs text-brand-black/60 py-8 text-center">Belum ada data bulanan.</p>
                        ) : (
                            <div className="space-y-2">
                                <svg
                                    viewBox={`0 0 ${chartW} ${chartH}`}
                                    className="w-full h-44 overflow-visible"
                                    role="img"
                                    aria-label="Grafik Revenue dan Volume Bulanan"
                                >
                                    {monthlyTrend.map((m, idx) => {
                                        const barW = Math.min(36, stepX * 0.48);
                                        const x = padX + idx * stepX + (stepX - barW) / 2;
                                        const barH = ((Number(m.revenue) || 0) / maxMonthRev) * plotH;
                                        const y = padY + plotH - barH;
                                        return (
                                            <g key={m.month}>
                                                <rect
                                                    x={x}
                                                    y={y}
                                                    width={barW}
                                                    height={Math.max(2, barH)}
                                                    rx={3}
                                                    fill="#CA4C12"
                                                    opacity="0.88"
                                                >
                                                    <title>{`${m.month}: ${formatRupiah(m.revenue)} (${m.bookings} booking)`}</title>
                                                </rect>
                                                <text
                                                    x={padX + idx * stepX + stepX / 2}
                                                    y={chartH - 2}
                                                    textAnchor="middle"
                                                    className="fill-brand-black/65 text-[10px] font-semibold"
                                                >
                                                    {m.month}
                                                </text>
                                            </g>
                                        );
                                    })}
                                    {monthlyTrend.length > 1 && (
                                        <polyline
                                            fill="none"
                                            stroke="#3A4950"
                                            strokeWidth="2"
                                            points={linePoints}
                                        />
                                    )}
                                    {monthlyTrend.map((m, idx) => {
                                        const cx = padX + idx * stepX + stepX / 2;
                                        const cy = padY + plotH - ((Number(m.bookings) || 0) / maxMonthBookings) * plotH;
                                        return (
                                            <g key={`pt-${m.month}`}>
                                                <circle cx={cx} cy={cy} r={3.5} fill="#3A4950" stroke="#FFFFFF" strokeWidth="1.5" />
                                                <text
                                                    x={cx}
                                                    y={cy - 7}
                                                    textAnchor="middle"
                                                    className="fill-brand-black text-[10px] font-bold"
                                                >
                                                    {m.bookings}
                                                </text>
                                            </g>
                                        );
                                    })}
                                </svg>
                                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-1 border-t border-brand-pastel/70">
                                    {monthlyTrend.map((m) => (
                                        <div key={`lbl-${m.month}`} className="text-[11px]">
                                            <div className="font-semibold text-brand-black/65 tabular-nums">{m.month}</div>
                                            <div className="font-bold text-brand-black tabular-nums truncate">
                                                {formatRupiah(m.revenue)}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* 2. Funnel Status Pesanan (Stacked Bar) */}
                    <div className="lg:col-span-5 bg-white border border-brand-pastel rounded-lg p-4 space-y-4">
                        <div>
                            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-black">
                                Funnel Status Pesanan
                            </h3>
                            <p className="text-[11px] text-brand-black/60">
                                Proporsi Pending, Confirmed, Completed &amp; Cancelled pada periode terpilih.
                            </p>
                        </div>

                        {!hasFunnelData ? (
                            <p className="text-xs text-brand-black/60 py-8 text-center">Belum ada pesanan pada periode ini.</p>
                        ) : (
                            <div className="space-y-4">
                                <div className="h-5 w-full rounded-full bg-brand-white overflow-hidden flex border border-brand-pastel/70">
                                    {funnelItems.map((item) => {
                                        const pct = (item.count / funnelTotal) * 100;
                                        if (pct <= 0) return null;
                                        return (
                                            <div
                                                key={item.key}
                                                style={{ width: `${pct}%`, backgroundColor: item.color }}
                                                title={`${item.label}: ${item.count} (${Math.round(pct)}%)`}
                                                className="h-full transition-all"
                                            />
                                        );
                                    })}
                                </div>

                                <div className="grid grid-cols-2 gap-2.5">
                                    {funnelItems.map((item) => {
                                        const pct = Math.round((item.count / funnelTotal) * 100);
                                        return (
                                            <div
                                                key={`leg-${item.key}`}
                                                className="flex items-center justify-between p-2.5 rounded border border-brand-pastel/80 bg-brand-white/50"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className="w-2.5 h-2.5 rounded-full shrink-0"
                                                        style={{ backgroundColor: item.color }}
                                                    />
                                                    <span className="text-xs font-semibold text-brand-black">{item.label}</span>
                                                </div>
                                                <span className="text-xs font-bold tabular-nums text-brand-black">
                                                    {item.count} <span className="text-brand-black/55 font-medium">({pct}%)</span>
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* 3. Utilisasi Unit / Hari (Heatmap Kalender 30 Hari) */}
                <div className="bg-white border border-brand-pastel rounded-lg p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-black">
                                Utilisasi Unit / Hari (30 Hari Terakhir)
                            </h3>
                            <p className="text-[11px] text-brand-black/60">
                                Persentase unit sedang disewa vs total katalog harian untuk memantau peak season &amp; idle days.
                            </p>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-semibold text-brand-black/65">
                            <span>Idle (0%)</span>
                            <span className="w-3 h-3 rounded-xs bg-brand-white border border-brand-pastel" />
                            <span className="w-3 h-3 rounded-xs bg-[#FFEDD5] border border-[#FED7AA]" />
                            <span className="w-3 h-3 rounded-xs bg-[#FB923C]" />
                            <span className="w-3 h-3 rounded-xs bg-brand-orange" />
                            <span>Peak</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-6 sm:grid-cols-10 lg:grid-cols-15 gap-1.5">
                        {dailyUtilization.map((d) => (
                            <div
                                key={d.date}
                                title={`${d.date}: ${d.rented_units}/${d.total_units} unit (${d.percent}%)`}
                                className={`p-1.5 rounded border text-center ${utilColor(d.percent)}`}
                            >
                                <div className="text-[10px] font-semibold tabular-nums opacity-80">{d.date.slice(5)}</div>
                                <div className="text-xs font-bold tabular-nums">{d.percent}%</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* 4. Top Alat Tersewa (Horizontal Bar) */}
                <div className="bg-white border border-brand-pastel rounded-lg overflow-hidden">
                    <div className="px-4 py-3 bg-brand-white border-b border-brand-pastel">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-brand-black">
                            Top 10 Alat Tersewa (Hari Sewa &amp; Kontribusi Pendapatan)
                        </h3>
                    </div>
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-brand-pastel text-[11px] font-bold uppercase tracking-wider text-brand-black/70">
                                <th className="py-3 px-4 w-12">#</th>
                                <th className="py-3 px-4">Nama SKU</th>
                                <th className="py-3 px-4">Hari Sewa</th>
                                <th className="py-3 px-4">Frekuensi / Qty</th>
                                <th className="py-3 px-4 text-right">Kontribusi Omzet</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-pastel text-sm">
                            {topItems.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-10 text-center text-xs text-brand-black/65">
                                        Belum ada pesanan berstatus Confirmed atau Completed pada periode ini.
                                    </td>
                                </tr>
                            ) : (
                                topItems.map((it, idx) => {
                                    const days = Number(it.rental_days) || 0;
                                    const rev = Number(it.total_revenue) || 0;
                                    const pct = Math.round((days / maxDays) * 100);
                                    const revShare = Math.round((rev / totalSummaryRevenue) * 100);
                                    return (
                                        <tr key={it.item_id ?? idx}>
                                            <td className="py-3 px-4 text-xs font-bold tabular-nums">{idx + 1}</td>
                                            <td className="py-3 px-4">
                                                <div className="text-xs font-semibold">{it.item_name_snapshot}</div>
                                                <div className="mt-1.5 h-1.5 w-full max-w-xs rounded-full bg-brand-white overflow-hidden">
                                                    <div
                                                        className="h-full bg-brand-orange rounded-full"
                                                        style={{ width: `${pct}%` }}
                                                    />
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 text-xs font-bold tabular-nums">
                                                {days} hari
                                            </td>
                                            <td className="py-3 px-4 text-xs tabular-nums">
                                                {it.rental_count}x · {it.total_units} unit
                                            </td>
                                            <td className="py-3 px-4 text-xs font-bold tabular-nums text-right">
                                                {formatRupiah(rev)}{' '}
                                                <span className="text-brand-black/55 font-medium">({revShare}%)</span>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}
