import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    BarChart3,
    CalendarDays,
    CheckCircle2,
    Clock,
    ExternalLink,
    LogOut,
    Megaphone,
    MessageCircle,
    Package,
    Settings,
    X,
} from 'lucide-react';
import { useEffect, useState } from 'react';

export default function AdminLayout({ title = 'Panel Admin', active = 'items', stats = {}, children }) {
    const { props } = usePage();
    const initialFlash = props?.flash?.success || null;
    const [flashState, setFlashState] = useState(() =>
        initialFlash ? { message: initialFlash, key: 1 } : null
    );
    const [isFading, setIsFading] = useState(false);

    useEffect(() => {
        const removeListener = router.on('success', (event) => {
            const nextMessage = event.detail?.page?.props?.flash?.success || null;
            if (nextMessage) {
                setFlashState((prev) => ({ message: nextMessage, key: (prev?.key ?? 0) + 1 }));
                setIsFading(false);
            }
        });

        return () => removeListener();
    }, []);

    useEffect(() => {
        if (!flashState?.message) return;

        setIsFading(false);
        const fadeTimer = window.setTimeout(() => setIsFading(true), 3200);
        const hideTimer = window.setTimeout(() => setFlashState(null), 3500);

        return () => {
            window.clearTimeout(fadeTimer);
            window.clearTimeout(hideTimer);
        };
    }, [flashState?.key]);

    const navItems = [
        { key: 'items', href: '/admin', label: 'Katalog Alat', icon: Package },
        { key: 'promotions', href: '/admin/promotions', label: 'Panel Promosi', icon: Megaphone },
        { key: 'analytics', href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
        { key: 'calendar', href: '/admin/calendar', label: 'Kalender Sewa', icon: CalendarDays },
        { key: 'inquiries', href: '/admin/inquiries', label: 'Riwayat Pesanan WA', icon: MessageCircle },
        { key: 'settings', href: '/admin/settings', label: 'Pengaturan WA', icon: Settings },
    ];

    const kpiCards = [
        {
            label: 'Total Unit Katalog',
            value: stats.total_items ?? 0,
            valueClass: 'text-brand-black',
            icon: Package,
            iconWrap: 'bg-brand-black/5 text-brand-black',
        },
        {
            label: 'Tersedia',
            value: stats.available_items ?? 0,
            valueClass: 'text-[#059669]',
            icon: CheckCircle2,
            iconWrap: 'bg-[#ECFDF5] text-[#059669]',
        },
        {
            label: 'Sedang Disewa',
            value: stats.rented_items ?? 0,
            sublabel: `Jadwal aktif hari ini: ${stats.active_rentals_today ?? 0}`,
            valueClass: 'text-[#DC2626]',
            icon: Clock,
            iconWrap: 'bg-[#FEF2F2] text-[#DC2626]',
        },
        {
            label: 'Pesanan WA Aktif',
            value: stats.active_inquiries ?? stats.total_inquiries ?? 0,
            sublabel: `Total all-time: ${stats.total_inquiries ?? 0} · Cancelled: ${stats.cancelled_inquiries ?? 0}`,
            valueClass: 'text-brand-orange',
            icon: MessageCircle,
            iconWrap: 'bg-brand-orange/10 text-brand-orange',
        },
    ];

    return (
        <div className="min-h-screen bg-[#F8FAFC] text-brand-black flex flex-col lg:flex-row">
            <Head title={title} />

            {/* Sidebar */}
            <aside className="lg:w-64 lg:sticky lg:top-0 lg:h-screen bg-[#111827] text-brand-white p-5 flex flex-col justify-between shrink-0 border-r border-white/5">
                <div className="space-y-6">
                    <div className="flex items-center justify-between pb-4 border-b border-white/10">
                        <Link href="/" className="flex items-center gap-2">
                            <img src="/images/logo/alorent-logo.png" alt="Alorent" className="h-8 w-auto bg-white rounded-lg px-2 py-0.5 object-contain" />
                        </Link>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide bg-brand-orange text-white">
                            ADMIN
                        </span>
                    </div>

                    <div className="space-y-2">
                        <div className="px-3 text-[10px] font-semibold uppercase tracking-widest text-white/40">
                            Menu Utama
                        </div>
                        <nav className="space-y-1">
                            {navItems.map(({ key, href, label, icon: Icon }) => (
                                <Link
                                    key={key}
                                    href={href}
                                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                                        active === key
                                            ? 'bg-brand-orange text-white shadow-sm shadow-brand-orange/30'
                                            : 'text-white/70 hover:text-white hover:bg-white/10'
                                    }`}
                                >
                                    <Icon className="w-4 h-4 shrink-0" /> {label}
                                </Link>
                            ))}
                        </nav>
                    </div>
                </div>

                <div className="pt-4 border-t border-white/10 space-y-2">
                    <Link
                        href="/catalog"
                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                    >
                        <ExternalLink className="w-3.5 h-3.5" /> Lihat Katalog Publik
                    </Link>
                    <button
                        type="button"
                        onClick={() => router.post('/logout')}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                    >
                        <LogOut className="w-3.5 h-3.5" /> Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-5 sm:p-6 lg:p-8 space-y-6 max-w-[1440px] w-full mx-auto">
                {flashState?.message && (
                    <div
                        role="status"
                        className={`p-3.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-semibold text-[#059669] flex items-center justify-between gap-3 shadow-xs transition-all duration-300 ${
                            isFading ? 'opacity-0 -translate-y-1' : 'opacity-100 translate-y-0'
                        }`}
                    >
                        <span>{flashState.message}</span>
                        <button
                            type="button"
                            onClick={() => setFlashState(null)}
                            aria-label="Tutup notifikasi"
                            className="p-0.5 text-[#059669]/70 hover:text-[#059669] cursor-pointer"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </div>
                )}

                {/* KPI Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {kpiCards.map(({ label, value, sublabel, valueClass, icon: Icon, iconWrap }) => (
                        <div
                            key={label}
                            className="bg-white border border-brand-pastel/80 rounded-2xl p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] hover:shadow-md transition-shadow flex items-start justify-between gap-3"
                        >
                            <div>
                                <div className="text-xs font-medium text-brand-black/65">{label}</div>
                                <div className={`text-2xl font-bold tabular-nums mt-1.5 ${valueClass}`}>{value}</div>
                                {sublabel && (
                                    <div className="text-[11px] text-brand-black/55 tabular-nums mt-1">{sublabel}</div>
                                )}
                            </div>
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${iconWrap}`}>
                                <Icon className="w-4 h-4" />
                            </div>
                        </div>
                    ))}
                </div>

                {children}
            </main>
        </div>
    );
}
