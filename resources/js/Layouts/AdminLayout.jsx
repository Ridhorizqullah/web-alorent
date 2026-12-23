import { Head, Link, router, usePage } from '@inertiajs/react';
import { ExternalLink, LogOut, MessageCircle, Package, Settings, X } from 'lucide-react';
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
        { key: 'inquiries', href: '/admin/inquiries', label: 'Riwayat Pesanan WA', icon: MessageCircle },
        { key: 'settings', href: '/admin/settings', label: 'Pengaturan WA', icon: Settings },
    ];

    return (
        <div className="min-h-screen bg-brand-white text-brand-black flex flex-col lg:flex-row">
            <Head title={title} />

            {/* Sidebar */}
            <aside className="lg:w-64 bg-brand-black text-brand-white p-5 flex flex-col justify-between shrink-0">
                <div className="space-y-8">
                    <div className="flex items-center justify-between pb-4 border-b border-white/10">
                        <Link href="/" className="flex items-center gap-2">
                            <img src="/images/logo/alorent-white.png" alt="Alorent" className="h-8 w-auto" />
                        </Link>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-brand-orange text-white">ADMIN</span>
                    </div>

                    <nav className="space-y-1.5 pt-2">
                        {navItems.map(({ key, href, label, icon: Icon }) => (
                            <Link
                                key={key}
                                href={href}
                                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-md text-sm font-semibold ${
                                    active === key
                                        ? 'bg-brand-orange text-white'
                                        : 'text-brand-pastel hover:bg-white/10'
                                }`}
                            >
                                <Icon className="w-4 h-4" /> {label}
                            </Link>
                        ))}
                    </nav>
                </div>

                <div className="pt-6 border-t border-white/10 space-y-2.5">
                    <Link
                        href="/catalog"
                        className="inline-flex items-center gap-2 text-xs font-medium text-brand-pastel hover:text-white"
                    >
                        <ExternalLink className="w-3.5 h-3.5" /> Lihat Katalog Publik
                    </Link>
                    <button
                        type="button"
                        onClick={() => router.post('/logout')}
                        className="flex items-center gap-2 text-xs font-semibold text-brand-pastel hover:text-white cursor-pointer"
                    >
                        <LogOut className="w-3.5 h-3.5" /> Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-6 lg:p-8 space-y-6">
                {flashState?.message && (
                    <div
                        role="status"
                        className={`p-3.5 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-semibold text-[#059669] flex items-center justify-between gap-3 transition-all duration-300 ${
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
                    <div className="bg-white border border-brand-pastel rounded-lg p-4">
                        <div className="text-xs font-medium text-brand-black/70">Total Unit Katalog</div>
                        <div className="text-2xl font-bold tabular-nums mt-1">{stats.total_items ?? 0}</div>
                    </div>
                    <div className="bg-white border border-brand-pastel rounded-lg p-4">
                        <div className="text-xs font-medium text-brand-black/70">Tersedia</div>
                        <div className="text-2xl font-bold tabular-nums text-[#059669] mt-1">
                            {stats.available_items ?? 0}
                        </div>
                    </div>
                    <div className="bg-white border border-brand-pastel rounded-lg p-4">
                        <div className="text-xs font-medium text-brand-black/70">Sedang Disewa</div>
                        <div className="text-2xl font-bold tabular-nums text-[#DC2626] mt-1">
                            {stats.rented_items ?? 0}
                        </div>
                    </div>
                    <div className="bg-white border border-brand-pastel rounded-lg p-4">
                        <div className="text-xs font-medium text-brand-black/70">Total Pesanan WA</div>
                        <div className="text-2xl font-bold tabular-nums text-brand-orange mt-1">
                            {stats.total_inquiries ?? 0}
                        </div>
                    </div>
                </div>

                {children}
            </main>
        </div>
    );
}
