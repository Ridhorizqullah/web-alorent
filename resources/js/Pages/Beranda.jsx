import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Calendar, ChevronRight } from 'lucide-react';
import PortalLayout from '../Components/PortalLayout';
import { formatRupiah } from '../lib/format';

export default function Beranda({ categories = [], featuredItems = [] }) {
    const heroItem = featuredItems.find((i) => i.name.includes('A6700')) || featuredItems[0];

    return (
        <PortalLayout>
            <Head title="Beranda" />

            {/* Full-Bleed Studio Hero (360px height so Peralatan Populer peeks above the fold on 1440px) */}
            <section className="relative w-full h-[340px] sm:h-[370px] bg-[#0F1115] overflow-hidden">
                {/* Transparent Studio Camera Cutout floating seamlessly on right */}
                <div className="absolute inset-y-0 right-0 w-full md:w-[55%] flex items-center justify-center md:justify-end md:pr-16 pointer-events-none">
                    <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                            background:
                                'radial-gradient(circle at 65% 50%, rgba(202, 76, 18, 0.16) 0%, rgba(15, 17, 21, 0) 68%)',
                        }}
                    />
                    <img
                        src="/images/hero-camera.png"
                        alt={heroItem?.name || 'Sony A6700 Cinema Hybrid'}
                        className="relative z-10 h-[220px] sm:h-[290px] w-auto object-contain opacity-95"
                    />
                </div>

                {/* Left-to-right editorial vignette */}
                <div
                    className="absolute inset-0 pointer-events-none z-10"
                    style={{
                        background:
                            'linear-gradient(90deg, rgba(15,17,21,0.94) 0%, rgba(15,17,21,0.58) 55%, rgba(15,17,21,0.12) 100%)',
                    }}
                />

                <div className="relative z-20 max-w-[1280px] mx-auto h-full px-6 flex items-center pb-6">
                    <div className="max-w-xl flex flex-col items-start gap-3">
                        {/* Clean Monospaced SKU + Ready Chip */}
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[11px] font-medium px-2 py-0.5 rounded bg-white/10 border border-white/15 text-[#E1DAD0] tabular-nums">
                                SKU {heroItem?.item_code || 'ALRINV002'}
                            </span>
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#059669]/20 border border-[#059669]/30 text-[#34D399] text-[11px] font-semibold tabular-nums">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" />
                                Ready {heroItem?.stock_qty || 1} {heroItem?.unit || 'unit'}
                            </span>
                        </div>

                        <h1 className="text-3xl sm:text-[38px] leading-[1.12] font-bold tracking-tight text-white">
                            {heroItem?.name || 'Sony A6700 ILCE-6700'}
                        </h1>

                        <div className="flex items-baseline gap-2">
                            <span className="text-xl font-bold text-[#FAFAF9] tabular-nums">
                                {formatRupiah(heroItem?.daily_price || 250000)}
                            </span>
                            <span className="text-sm text-[#E1DAD0]/80">/ hari · Siap produksi hari ini</span>
                        </div>

                        <div className="flex items-center gap-3 pt-1">
                            <Link
                                href={heroItem ? `/items/${heroItem.slug}` : '/catalog'}
                                className="inline-flex items-center gap-2 rounded bg-[#CA4C12] hover:bg-[#B03F0D] text-white px-5 py-2.5 text-[13px] font-semibold transition-colors"
                            >
                                <span>Lihat Detail Unit</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                            <Link
                                href="/catalog"
                                className="inline-flex items-center rounded border border-white/20 hover:border-white/45 text-[#FAFAF9] px-4 py-2.5 text-[13px] font-medium transition-colors"
                            >
                                Semua Katalog
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Sleek Anchored Rental Period Bar (52px, -mt-5) */}
            <div className="max-w-[1280px] mx-auto px-6 -mt-5 relative z-30">
                <Link
                    href="/catalog"
                    className="w-full h-[52px] rounded bg-[#CA4C12] hover:bg-[#B03F0D] border border-[#B03F0D] text-white px-5 flex items-center justify-between transition-colors"
                >
                    <div className="flex items-center gap-3.5">
                        <Calendar className="w-4 h-4 text-white shrink-0" />
                        <div className="flex flex-wrap items-baseline gap-x-2">
                            <span className="text-[13px] font-semibold text-white">Pilih periode sewa</span>
                            <span className="text-[12px] text-white/85 hidden sm:inline">
                                · Cek tarif harian &amp; kirim format pesanan ke WhatsApp Admin
                            </span>
                        </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-white shrink-0" />
                </Link>
            </div>

            {/* Section 1: Peralatan Populer (Visible above the fold on 1440px!) */}
            <section className="max-w-[1280px] mx-auto px-6 pt-8 pb-12 flex flex-col gap-5">
                <div className="flex items-end justify-between">
                    <div className="flex flex-col gap-0.5">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#CA4C12]">Pilihan</span>
                        <h2 className="text-xl sm:text-2xl font-bold text-[#3A4950]">Peralatan Populer</h2>
                    </div>
                    <Link
                        href="/catalog"
                        className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#CA4C12] hover:underline"
                    >
                        <span>Semua Katalog ({featuredItems.length}+)</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
                    {featuredItems.slice(0, 8).map((item) => (
                        <Link
                            key={item.id}
                            href={`/items/${item.slug}`}
                            className="group rounded bg-white border border-[#E1DAD0] hover:border-[#3A4950]/50 overflow-hidden flex flex-col transition-colors"
                        >
                            <div className="aspect-[4/3] w-full bg-white p-5 flex items-center justify-center border-b border-[#E1DAD0]">
                                {item.image_path ? (
                                    <img
                                        src={item.image_path}
                                        alt={item.name}
                                        className="w-full h-full object-contain"
                                    />
                                ) : (
                                    <span className="text-xs font-mono text-[#3A4950]/45">
                                        {item.item_code || 'ALORENT'}
                                    </span>
                                )}
                            </div>
                            <div className="p-4 bg-white flex-1 flex flex-col justify-between gap-2.5">
                                <div className="flex flex-col gap-1">
                                    <span className="font-mono text-[11px] text-[#3A4950]/60 tabular-nums">
                                        {item.category?.name} {item.item_code ? `· ${item.item_code}` : ''}
                                    </span>
                                    <h3 className="text-[14px] font-semibold text-[#3A4950] group-hover:text-[#CA4C12] line-clamp-2">
                                        {item.name}
                                    </h3>
                                </div>
                                <p className="text-[14px] font-bold text-[#CA4C12] tabular-nums">
                                    {formatRupiah(item.daily_price)}{' '}
                                    <span className="font-normal text-[12px] text-[#3A4950]/65">/ hari</span>
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Section 2: Kategori */}
            <section className="max-w-[1280px] mx-auto px-6 pb-12">
                <div className="flex flex-col gap-0.5 mb-4">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#CA4C12]">Jelajahi</span>
                    <h2 className="text-xl font-bold text-[#3A4950]">Kategori Peralatan</h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    {categories.map((cat) => (
                        <Link
                            key={cat.id}
                            href={`/catalog?category=${cat.slug}`}
                            className="bg-white border border-[#E1DAD0] hover:border-[#CA4C12] rounded px-4 py-3 flex items-center justify-between transition-colors"
                        >
                            <span className="text-[13px] font-semibold text-[#3A4950] truncate">{cat.name}</span>
                            <span className="text-xs font-semibold tabular-nums text-[#3A4950]/55 ml-2">
                                {cat.items_count}
                            </span>
                        </Link>
                    ))}
                </div>
            </section>
        </PortalLayout>
    );
}
