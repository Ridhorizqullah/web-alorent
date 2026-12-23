import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Calendar, ChevronRight, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import PortalLayout from '../Components/PortalLayout';
import { formatRupiah } from '../lib/format';

export default function Beranda({ categories = [], featuredItems = [] }) {
    const slides = featuredItems.filter((i) => i.image_path).slice(0, 8);
    const [activeIdx, setActiveIdx] = useState(0);
    const [muted, setMuted] = useState(true);
    const [hasVideo, setHasVideo] = useState(false);
    const videoRef = useRef(null);

    useEffect(() => {
        if (hasVideo || slides.length <= 1) return;
        const timer = setInterval(() => {
            setActiveIdx((prev) => (prev + 1) % slides.length);
        }, 4200);
        return () => clearInterval(timer);
    }, [hasVideo, slides.length]);

    const toggleMute = () => {
        const next = !muted;
        setMuted(next);
        if (videoRef.current) {
            videoRef.current.muted = next;
        }
    };

    const activeSlide = slides[activeIdx] || featuredItems[0];

    return (
        <PortalLayout>
            <Head title="Beranda" />

            {/* BSM-style Rounded Video / Animated Studio Showcase */}
            <section className="max-w-[1280px] mx-auto px-6 pt-5">
                <div className="relative w-full h-[320px] sm:h-[380px] rounded-xl bg-[#0F1115] overflow-hidden border border-[#E1DAD0]">
                    {/* Optional MP4 Hero Video (drop public/videos/alorent-hero.mp4 to activate automatically) */}
                    <video
                        ref={videoRef}
                        src="/videos/alorent-hero.mp4"
                        autoPlay
                        muted={muted}
                        loop
                        playsInline
                        onCanPlay={() => setHasVideo(true)}
                        onError={() => setHasVideo(false)}
                        className={`absolute inset-0 w-full h-full object-cover ${hasVideo ? 'block' : 'hidden'}`}
                    />

                    {/* Animated Studio Gear Reel Fallback (smooth Ken Burns motion across real Alorent gear) */}
                    {!hasVideo && activeSlide && (
                        <div className="absolute inset-0 flex items-center justify-end pr-6 sm:pr-16 pointer-events-none">
                            <div
                                className="absolute inset-0"
                                style={{
                                    background:
                                        'radial-gradient(circle at 68% 50%, rgba(202, 76, 18, 0.22) 0%, rgba(15, 17, 21, 0) 68%)',
                                }}
                            />
                            <img
                                key={activeSlide.id}
                                src={activeIdx === 0 ? '/images/hero-camera.png' : activeSlide.image_path}
                                alt={activeSlide.name}
                                className="relative z-10 h-[210px] sm:h-[290px] w-auto object-contain animate-kenburns opacity-95 transition-opacity duration-700"
                            />
                        </div>
                    )}

                    {/* Left-to-right subtle studio vignette */}
                    <div
                        className="absolute inset-0 pointer-events-none z-10"
                        style={{
                            background:
                                'linear-gradient(90deg, rgba(15,17,21,0.92) 0%, rgba(15,17,21,0.48) 52%, rgba(15,17,21,0.12) 100%)',
                        }}
                    />

                    {/* Top-right Audio Toggle Pill (matching BSM Rental) */}
                    <button
                        type="button"
                        onClick={toggleMute}
                        className="absolute top-4 right-4 z-30 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/55 hover:bg-black/75 border border-white/15 text-[11px] font-semibold text-[#FAFAF9] transition-colors cursor-pointer"
                    >
                        {muted ? (
                            <>
                                <VolumeX className="w-3.5 h-3.5 text-[#E1DAD0]" />
                                <span>Audio Bisu</span>
                            </>
                        ) : (
                            <>
                                <Volume2 className="w-3.5 h-3.5 text-[#CA4C12]" />
                                <span>Audio Aktif</span>
                            </>
                        )}
                    </button>

                    {/* Left Editorial Info + Bottom-Left Progress Dots */}
                    <div className="relative z-20 h-full flex flex-col justify-between p-6 sm:p-8 max-w-xl">
                        <div className="pt-2 space-y-2.5">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-white/10 border border-white/15 text-[#E1DAD0] tabular-nums">
                                    {activeSlide?.item_code || 'ALORENT'}
                                </span>
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#059669]/20 text-[#34D399] text-[11px] font-semibold">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" />
                                    Ready {activeSlide?.stock_qty || 1} {activeSlide?.unit || 'unit'}
                                </span>
                            </div>

                            {activeSlide && (
                                <Link href={`/items/${activeSlide.slug}`} className="block group">
                                    <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white group-hover:text-[#E1DAD0] transition-colors">
                                        {activeSlide.name}
                                    </h1>
                                </Link>
                            )}

                            <p className="text-sm sm:text-base text-[#E1DAD0]/90 tabular-nums">
                                <strong className="text-white">{formatRupiah(activeSlide?.daily_price || 250000)}</strong>{' '}
                                / hari · Studio Alorent Camera Rental
                            </p>
                        </div>

                        {/* Bottom-Left Brand Label + Progress Dots (matching BSM Rental) */}
                        <div className="space-y-2.5">
                            <div className="flex items-center gap-3">
                                <span className="text-sm font-bold text-white tracking-tight">Alorent Rental</span>
                                <Link
                                    href={activeSlide ? `/items/${activeSlide.slug}` : '/catalog'}
                                    className="text-xs font-semibold text-[#CA4C12] hover:underline"
                                >
                                    Lihat Unit →
                                </Link>
                            </div>
                            {slides.length > 1 && (
                                <div className="flex items-center gap-1.5">
                                    {slides.map((s, idx) => (
                                        <button
                                            key={s.id}
                                            type="button"
                                            onClick={() => setActiveIdx(idx)}
                                            aria-label={`Slide ${idx + 1}`}
                                            className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                                idx === activeIdx
                                                    ? 'w-5 bg-[#CA4C12]'
                                                    : 'w-1.5 bg-white/35 hover:bg-white/60'
                                            }`}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Anchored Rental Period Bar */}
            <div className="max-w-[1280px] mx-auto px-6 pt-4">
                <Link
                    href="/catalog"
                    className="w-full h-[52px] rounded-lg bg-[#CA4C12] hover:bg-[#B03F0D] text-white px-5 flex items-center justify-between transition-colors"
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

            {/* Section 1: Peralatan Populer */}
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
                            className="group rounded-2xl bg-white border border-[#E1DAD0] hover:border-[#3A4950]/50 overflow-hidden flex flex-col transition-colors"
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
                            className="bg-white border border-[#E1DAD0] hover:border-[#CA4C12] rounded-xl px-4 py-3 flex items-center justify-between transition-colors"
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
