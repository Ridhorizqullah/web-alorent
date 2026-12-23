import { Link, router, usePage } from '@inertiajs/react';
import { LogOut, MessageCircle, Moon, Search, ShoppingBag, Sun, User, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';
import { normalizeWaPhone } from '../lib/format';

export default function PortalLayout({ children, initialSearch = '' }) {
    const { url, props } = usePage();
    const { totalUnits } = useCart();
    const [search, setSearch] = useState(initialSearch);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [isDark, setIsDark] = useState(() =>
        typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
    );

    useEffect(() => {
        document.documentElement.classList.toggle('dark', isDark);
        try {
            localStorage.setItem('alorent_theme', isDark ? 'dark' : 'light');
        } catch {
            // ignore storage errors
        }
    }, [isDark]);

    const waNumber = normalizeWaPhone(props?.site?.whatsappNumber || '628139498943');
    const waDirectUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
        'Halo Admin Alorent, saya ingin bertanya tentang ketersediaan alat sewa.'
    )}`;

    const handleSearch = (e) => {
        e.preventDefault();
        router.get('/catalog', search.trim() ? { q: search.trim() } : {}, { preserveState: true });
    };

    const navLinks = [
        { href: '/', label: 'Beranda', match: url === '/' },
        { href: '/catalog', label: 'Katalog Alat', match: url.startsWith('/catalog') || url.startsWith('/items') },
        { href: '/syarat-sewa', label: 'Syarat Sewa', match: url.startsWith('/syarat-sewa') },
        { href: '/kontak-admin', label: 'Kontak Admin', match: url.startsWith('/kontak-admin') },
    ];

    return (
        <div className="min-h-screen flex flex-col bg-brand-white text-brand-black">
            {/* Top Announcement Bar (30px, solid #CA4C12) */}
            <div className="h-[30px] w-full bg-brand-orange text-brand-white">
                <div className="max-w-[1280px] mx-auto h-full px-6 flex items-center justify-between text-[12px] font-medium">
                    <span>Cek unit &amp; QC sensor sebelum pickup · Studio Alorent</span>
                    <span className="hidden sm:inline">Sewa 3 hari, bayar 2 hari — Hubungi WA Admin</span>
                </div>
            </div>

            {/* 2-Row Sticky Header (tightened vertically for above-the-fold density) */}
            <header className="sticky top-0 z-40 bg-white">
                {/* Row 1 (60px): Logo, Search Input, Cart & WA Icon */}
                <div className="h-[60px] bg-white">
                    <div className="max-w-[1280px] mx-auto h-full px-6 flex items-center justify-between gap-6">
                        {/* Explicit min-w + gap-2.5 so cropped-camera icon and ALORENT. never collide */}
                        <Link
                            href="/"
                            className="min-w-[132px] flex items-center gap-2.5 shrink-0"
                            aria-label="Alorent Camera Rental"
                        >
                            <svg
                                viewBox="0 0 34 32"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                                className="w-8 h-7 shrink-0"
                                aria-hidden="true"
                            >
                                <path
                                    d="M11 2C11 0.89543 11.8954 0 13 0H21C22.1046 0 23 0.89543 23 2V4H29C31.7614 4 34 6.23858 34 9V11.2C32.2 10.4 30.2 10 28 10C21.3726 10 16 15.3726 16 22C16 25.3 17.3 28.3 19.5 30.5C19.3 30.5 19.1 30.5 19 30.5H5C2.23858 30.5 0 28.2614 0 25.5V9C0 6.23858 2.23858 4 5 4H11V2ZM10 9.5C8.61929 9.5 7.5 10.6193 7.5 12C7.5 13.3807 8.61929 14.5 10 14.5C11.3807 14.5 12.5 13.3807 12.5 12C12.5 10.6193 11.3807 9.5 10 9.5Z"
                                    fill="#CA4C12"
                                />
                            </svg>
                            <span className="text-[19px] font-extrabold tracking-tight text-brand-black leading-none">
                                ALORENT<span className="text-brand-orange">.</span>
                            </span>
                        </Link>

                        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl">
                            <div className="relative flex items-center w-full">
                                <Search className="w-4 h-4 text-brand-black/50 absolute left-3.5 pointer-events-none" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari kamera, lensa, atau merek..."
                                    className="w-full h-9 rounded bg-brand-white border border-brand-pastel pl-10 pr-4 text-[13px] text-brand-black placeholder:text-brand-black/50 focus:outline-none focus:border-brand-orange"
                                />
                            </div>
                        </form>

                        <div className="flex items-center gap-2.5 shrink-0">
                            <Link
                                href="/checkout"
                                aria-label="Lihat Keranjang Sewa"
                                className="relative h-9 px-3 rounded bg-white hover:bg-brand-white border border-brand-pastel text-brand-black flex items-center gap-2 transition-colors"
                            >
                                <ShoppingBag className="w-[17px] h-[17px]" />
                                <span className="hidden sm:inline text-[12px] font-semibold">Keranjang</span>
                                <span className="min-w-4 h-4 rounded-full bg-brand-orange text-white text-[10px] font-bold tabular-nums flex items-center justify-center px-1">
                                    {totalUnits}
                                </span>
                            </Link>
                            <a
                                href={waDirectUrl}
                                target="_blank"
                                rel="noreferrer"
                                aria-label="Chat WhatsApp Admin"
                                className="w-9 h-9 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white flex items-center justify-center transition-colors"
                            >
                                <MessageCircle className="w-[17px] h-[17px]" />
                            </a>
                            <button
                                type="button"
                                onClick={() => setIsDark((prev) => !prev)}
                                aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
                                title={isDark ? 'Mode Terang' : 'Mode Gelap'}
                                className="h-9 px-2.5 rounded-full bg-white hover:bg-brand-white border border-brand-pastel text-brand-black flex items-center gap-1.5 transition-colors cursor-pointer"
                            >
                                {isDark ? <Sun className="w-4 h-4 text-[#F59E0B]" /> : <Moon className="w-4 h-4" />}
                                <span className="hidden lg:inline text-[11px] font-semibold">
                                    {isDark ? 'Terang' : 'Gelap'}
                                </span>
                            </button>
                            {props?.auth?.user ? (
                                <div className="hidden sm:flex items-center gap-1.5">
                                    <Link
                                        href={props.auth.user.role === 'admin' ? '/admin' : '/catalog'}
                                        className="h-9 px-3 rounded bg-white hover:bg-brand-white border border-brand-pastel text-brand-black flex items-center gap-1.5 text-[12px] font-semibold transition-colors"
                                    >
                                        <User className="w-3.5 h-3.5" />
                                        <span className="max-w-[110px] truncate">{props.auth.user.name}</span>
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => router.post('/portal/logout')}
                                        title="Keluar"
                                        aria-label="Keluar"
                                        className="w-9 h-9 rounded bg-white hover:bg-brand-white border border-brand-pastel text-brand-black flex items-center justify-center transition-colors cursor-pointer"
                                    >
                                        <LogOut className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            ) : (
                                <Link
                                    href="/portal/login"
                                    className="h-9 px-3 rounded bg-brand-orange hover:bg-brand-orange-hover text-brand-white text-[12px] font-semibold flex items-center gap-1.5 transition-colors"
                                >
                                    <User className="w-3.5 h-3.5" />
                                    <span>Masuk</span>
                                </Link>
                            )}
                            <button
                                type="button"
                                onClick={() => setMobileOpen(!mobileOpen)}
                                className="md:hidden w-9 h-9 rounded border border-brand-pastel bg-white text-brand-black flex items-center justify-center"
                                aria-label="Toggle menu"
                            >
                                {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Row 2 (40px): Category Navigation */}
                <div className="h-10 bg-white border-b border-brand-pastel">
                    <nav className="max-w-[1280px] mx-auto h-full px-6 flex items-center gap-7 overflow-x-auto">
                        {navLinks.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`text-[13px] h-full inline-flex items-center whitespace-nowrap transition-colors border-b-2 ${
                                    item.match
                                        ? 'font-semibold text-brand-black border-brand-orange'
                                        : 'text-brand-black/70 border-transparent hover:text-brand-black'
                                }`}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>
                </div>

                {mobileOpen && (
                    <div className="md:hidden border-b border-brand-pastel bg-white px-6 py-3">
                        <form onSubmit={handleSearch} className="relative">
                            <Search className="w-4 h-4 text-brand-black/50 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari kamera, lensa, atau merek..."
                                className="w-full h-9 pl-9 pr-3 text-sm bg-brand-white border border-brand-pastel rounded"
                            />
                        </form>
                    </div>
                )}
            </header>

            <main key={url.split('?')[0]} className="flex-1 alorent-page-enter">{children}</main>

            {/* Footer */}
            <footer className="bg-brand-black text-brand-white border-t border-brand-pastel mt-14">
                <div className="max-w-[1280px] mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div className="md:col-span-2 space-y-3">
                        <img
                            src="/images/logo/alorent-white.png"
                            alt="Alorent Camera Rental"
                            className="h-9 w-auto object-contain"
                        />
                        <p className="text-sm text-brand-pastel/85 max-w-md leading-relaxed">
                            Portal sewa peralatan kamera, lensa, lighting, dan rig produksi profesional. Pilih alat, atur
                            durasi hari, dan kirim rincian pesanan langsung ke WhatsApp Admin.
                        </p>
                    </div>
                    <div className="space-y-2.5">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-brand-pastel">Navigasi</h4>
                        <ul className="space-y-2 text-sm text-brand-white/85">
                            <li><Link href="/catalog" className="hover:text-white">Katalog Alat</Link></li>
                            <li><Link href="/checkout" className="hover:text-white">Keranjang &amp; Checkout</Link></li>
                            <li><Link href="/syarat-sewa" className="hover:text-white">Syarat &amp; Ketentuan</Link></li>
                            <li><Link href="/login" className="hover:text-white">Panel Admin</Link></li>
                        </ul>
                    </div>
                    <div className="space-y-2.5">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-brand-pastel">Kontak Cepat</h4>
                        <p className="text-sm text-brand-white/85">
                            <a href={waDirectUrl} target="_blank" rel="noreferrer" className="hover:text-white hover:underline">
                                WhatsApp: {props?.site?.businessName || 'Alorent Camera & Equipment Rental'}
                            </a>
                        </p>
                        <p className="text-sm text-brand-white/85">Instagram: @alorentcamera</p>
                        <p className="text-sm text-brand-white/85">Domain: alorent.store</p>
                    </div>
                </div>
                <div className="border-t border-white/10 py-4 px-6 text-center text-xs text-brand-pastel/75">
                    © {new Date().getFullYear()} Alorent Camera Equipment Rental. All rights reserved.
                </div>
            </footer>
        </div>
    );
}
