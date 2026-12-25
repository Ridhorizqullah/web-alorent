import { Link, router, usePage } from '@inertiajs/react';
import { LogOut, Menu, Moon, ShoppingBag, Sun, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';
import { buildWhatsAppUrl } from '../lib/format';

export default function PortalLayout({ children }) {
    const { url, props } = usePage();
    const { totalUnits } = useCart();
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

    const waDirectUrl = buildWhatsAppUrl(
        props?.site?.whatsappNumber,
        'Halo Admin Alorent, saya ingin bertanya tentang ketersediaan alat sewa.'
    );

    const navLinks = [
        { href: '/', label: 'Beranda', match: url === '/' },
        { href: '/catalog', label: 'Katalog Alat', match: url.startsWith('/catalog') || url.startsWith('/items') },
        { href: '/#paket-syuting', label: 'Paket', match: false },
        { href: '/#cara-kerja', label: 'Cara Sewa', match: false },
    ];

    return (
        <div className="min-h-screen flex flex-col bg-brand-white text-brand-black">
            {/* Thin Top Announcement Bar */}
            <div className="h-[30px] w-full bg-brand-orange text-brand-white">
                <div className="max-w-7xl mx-auto h-full px-6 flex items-center justify-center text-xs font-medium truncate">
                    <span>
                        Cek unit &amp; QC sensor sebelum pickup · Promo: Sewa 3 hari, bayar 2 hari — Hubungi WA Admin
                    </span>
                </div>
            </div>

            {/* Single-Row Sticky Navbar */}
            <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-brand-pastel">
                <div className="max-w-7xl mx-auto h-16 px-6 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-8">
                        <Link href="/" className="flex items-center shrink-0" aria-label="Alorent Camera Rental">
                            <img
                                src="/images/logo/alorent-logo.png"
                                alt="Alorent"
                                className="h-9 w-auto object-contain"
                            />
                        </Link>

                        <nav className="hidden md:flex items-center gap-6">
                            {navLinks.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`text-[13px] whitespace-nowrap transition-colors ${
                                        item.match
                                            ? 'font-semibold text-brand-orange'
                                            : 'font-medium text-brand-black/80 hover:text-brand-black'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </nav>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={() => setIsDark((prev) => !prev)}
                            aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
                            title={isDark ? 'Mode Terang' : 'Mode Gelap'}
                            className="h-9 px-2.5 rounded-xl bg-white hover:bg-brand-white border border-brand-pastel text-brand-black flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                            {isDark ? <Sun className="w-4 h-4 text-[#F59E0B]" /> : <Moon className="w-4 h-4" />}
                            <span className="hidden lg:inline text-[11px] font-semibold">
                                {isDark ? 'Terang' : 'Gelap'}
                            </span>
                        </button>

                        <Link
                            href="/checkout"
                            aria-label="Lihat Keranjang Sewa"
                            className="h-9 px-3 rounded-xl bg-white hover:bg-brand-white border border-brand-pastel text-brand-black flex items-center gap-2 transition-colors"
                        >
                            <ShoppingBag className="w-4 h-4" />
                            <span className="hidden sm:inline text-xs font-semibold">Keranjang</span>
                            <span className="min-w-4 h-4 rounded-full bg-brand-orange text-white text-[10px] font-bold tabular-nums flex items-center justify-center px-1">
                                {totalUnits}
                            </span>
                        </Link>

                        {props?.auth?.user ? (
                            <div className="hidden sm:flex items-center gap-1.5">
                                <Link
                                    href={props.auth.user.role === 'admin' ? '/admin' : '/catalog'}
                                    className="h-9 px-3 rounded-xl bg-white hover:bg-brand-white border border-brand-pastel text-brand-black flex items-center gap-1.5 text-xs font-semibold transition-colors"
                                >
                                    <User className="w-3.5 h-3.5" />
                                    <span className="max-w-[110px] truncate">{props.auth.user.name}</span>
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => router.post('/portal/logout')}
                                    title="Keluar"
                                    aria-label="Keluar"
                                    className="w-9 h-9 rounded-xl bg-white hover:bg-brand-white border border-brand-pastel text-brand-black flex items-center justify-center transition-colors cursor-pointer"
                                >
                                    <LogOut className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        ) : (
                            <Link
                                href="/portal/login"
                                className="h-9 px-3.5 rounded-xl bg-brand-orange hover:bg-brand-orange-hover text-brand-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                            >
                                <User className="w-3.5 h-3.5" />
                                <span>Masuk</span>
                            </Link>
                        )}

                        <button
                            type="button"
                            onClick={() => setMobileOpen(!mobileOpen)}
                            className="md:hidden w-9 h-9 rounded-xl border border-brand-pastel bg-white text-brand-black flex items-center justify-center"
                            aria-label="Toggle menu"
                        >
                            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                        </button>
                    </div>
                </div>

                {mobileOpen && (
                    <div className="md:hidden border-t border-brand-pastel bg-white px-6 py-3 flex flex-col gap-2">
                        {navLinks.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className={`py-1.5 text-sm ${
                                    item.match ? 'font-semibold text-brand-orange' : 'text-brand-black/80'
                                }`}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </div>
                )}
            </header>

            <main key={url.split('?')[0]} className="flex-1 alorent-page-enter">
                {children}
            </main>

            {/* Compact 3-Column Footer */}
            <footer className="bg-brand-black text-brand-white border-t border-brand-pastel">
                <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="space-y-3">
                        <img
                            src="/images/logo/alorent-logo.png"
                            alt="Alorent Camera Rental"
                            className="h-9 w-auto object-contain bg-white rounded-lg px-2 py-1"
                        />
                        <p className="text-xs text-brand-pastel/85 leading-relaxed max-w-xs">
                            Portal sewa peralatan kamera, lensa, lighting, dan rig produksi profesional.
                        </p>
                        <p className="text-[11px] text-brand-pastel/65">
                            © {new Date().getFullYear()} Alorent Camera Equipment Rental.
                        </p>
                    </div>
                    <div className="space-y-2.5">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-brand-pastel">Navigasi</h4>
                        <ul className="space-y-1.5 text-xs text-brand-white/85">
                            <li>
                                <Link href="/catalog" className="hover:text-white">
                                    Katalog Alat
                                </Link>
                            </li>
                            <li>
                                <Link href="/checkout" className="hover:text-white">
                                    Keranjang &amp; Checkout
                                </Link>
                            </li>
                            <li>
                                <Link href="/kontak-admin" className="hover:text-white">
                                    Kontak Admin
                                </Link>
                            </li>
                            <li>
                                <Link href="/login" className="hover:text-white">
                                    Panel Admin
                                </Link>
                            </li>
                        </ul>
                    </div>
                    <div className="space-y-2.5">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-brand-pastel">
                            Kontak Cepat
                        </h4>
                        <p className="text-xs text-brand-white/85">
                            <a href={waDirectUrl} target="_blank" rel="noreferrer" className="hover:text-white hover:underline">
                                WhatsApp: {props?.site?.businessName || 'Alorent Camera & Equipment Rental'}
                            </a>
                        </p>
                        <p className="text-xs text-brand-white/85">Instagram: @alorentcamera</p>
                        <p className="text-xs text-brand-white/85">Web: alorent.store</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
