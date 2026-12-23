import { Head, Link, router, usePage } from '@inertiajs/react';
import { LogOut, MessageCircle, Package, Settings } from 'lucide-react';

export default function AdminLayout({ title = 'Panel Admin', active = 'items', stats = {}, children }) {
    const { props } = usePage();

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
                <div className="space-y-6">
                    <div className="flex items-center justify-between">
                        <Link href="/" className="flex items-center gap-2">
                            <img src="/images/logo/alorent-white.png" alt="Alorent" className="h-8 w-auto" />
                        </Link>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-brand-orange text-white">ADMIN</span>
                    </div>

                    <nav className="space-y-1.5">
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

                <div className="pt-6 border-t border-white/10 space-y-2">
                    <Link href="/catalog" className="block text-xs text-brand-pastel hover:text-white">
                        Lihat Katalog Publik →
                    </Link>
                    <button
                        type="button"
                        onClick={() => router.post('/logout')}
                        className="inline-flex items-center gap-2 text-xs font-semibold text-brand-pastel hover:text-white cursor-pointer"
                    >
                        <LogOut className="w-3.5 h-3.5" /> Keluar
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-6 lg:p-8 space-y-6">
                {props?.flash?.success && (
                    <div className="p-3.5 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-semibold text-[#059669]">
                        {props.flash.success}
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
