import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, Calendar, CheckCircle2, Headphones, MapPin, MessageCircle, ShieldCheck, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import EquipmentCard from '../Components/EquipmentCard';
import PortalLayout from '../Components/PortalLayout';
import StockBadge from '../Components/StockBadge';
import { useCart } from '../context/CartContext';
import { addDaysToIso, buildWhatsAppUrl, diffDaysIso, formatRupiah } from '../lib/format';

const SHOOTING_PACKAGES = [
    {
        name: 'Paket Konten Kreator',
        tag: 'Harian / Reels',
        gear: 'Body Mirrorless · Lensa Fix/Zoom · Mic Wireless',
        query: 'Sony',
    },
    {
        name: 'Paket Event & Wedding',
        tag: 'Dokumentasi',
        gear: 'Kamera Hybrid · Lensa 24-70mm / 70-200mm · LED/Flash',
        query: 'Lensa',
    },
    {
        name: 'Paket Produksi Video',
        tag: 'Komersial',
        gear: 'Kamera 4K · Gimbal Stabilizer · Monolight + Softbox',
        query: 'Gimbal',
    },
];

const HOW_IT_WORKS = [
    {
        step: '01',
        title: 'Pilih Alat & Durasi',
        desc: 'Tentukan kamera, lensa, atau lighting sesuai jadwal produksi.',
    },
    {
        step: '02',
        title: 'Konfirmasi via WA',
        desc: 'Kirim daftar keranjang ke WhatsApp Admin untuk cek jadwal & verifikasi.',
    },
    {
        step: '03',
        title: 'QC & Pickup Studio',
        desc: 'Sensor, baterai, dan kelengkapan dicek bersama sebelum unit dibawa.',
    },
];

const TRUST_POINTS = [
    {
        icon: Headphones,
        title: 'Gratis Konsultasi Gear',
        desc: 'Bingung pilih lensa atau lighting? Tim kami bantu rekomendasikan paketnya.',
    },
    {
        icon: MapPin,
        title: 'Lokasi Studio Jelas',
        desc: 'Pengambilan & pengembalian di Studio Alorent Camera dengan jadwal teratur.',
    },
    {
        icon: ShieldCheck,
        title: 'Unit Terawat & Siap Pakai',
        desc: 'Setiap unit dibersihkan berkala dan baterai terisi penuh sebelum serah terima.',
    },
];

const TESTIMONIALS = [
    {
        quote: 'Unit selalu bersih, sensor dicek bareng sebelum keluar, dan admin responsif banget buat jadwal mepet.',
        author: 'Raka Pratama',
        role: 'DOP · Visual Production',
    },
    {
        quote: 'Ambil paket kamera + lighting buat syuting brand lokal jadi jauh lebih praktis, baterai semua terisi penuh.',
        author: 'Nadia Kusuma',
        role: 'Content Creator',
    },
];

export default function Beranda({
    categories = [],
    featuredItems = [],
    promotions = [],
    businessAddress = 'Studio Alorent Camera',
}) {
    const { props } = usePage();
    const { startDate, durationDays, setStartDate, setDurationDays } = useCart();
    const waNumber = props?.site?.whatsappNumber || '628139498943';

    const todayIso = new Date().toISOString().slice(0, 10);
    const [pickupDate, setPickupDate] = useState(startDate || '');
    const [returnDate, setReturnDate] = useState(startDate ? addDaysToIso(startDate, durationDays) : '');

    const useCustomPromos = promotions.length > 0;
    const slides = useCustomPromos ? promotions : featuredItems.filter((i) => i.image_path).slice(0, 8);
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

    const handleSearchAvailability = (e) => {
        e.preventDefault();
        if (pickupDate) {
            setStartDate(pickupDate);
            if (returnDate) {
                const diff = diffDaysIso(pickupDate, returnDate);
                if (diff !== null) {
                    setDurationDays(Math.min(90, Math.max(1, diff)));
                }
            }
        }
        router.get('/catalog');
    };

    const activeSlide = slides[activeIdx] || featuredItems[0];
    const isCustomVideo = useCustomPromos && activeSlide?.media_type === 'video';

    return (
        <PortalLayout>
            <Head title="Beranda" />

            {/* 1. Compact Hero Banner + Floating Rental Period Bar */}
            <section className="max-w-7xl mx-auto px-6 pt-5">
                <div className="relative w-full h-[270px] sm:h-[320px] rounded-2xl bg-[#0F1115] overflow-hidden border border-brand-pastel">
                    <video
                        ref={videoRef}
                        src={isCustomVideo ? activeSlide.media_path : '/videos/alorent-hero.mp4'}
                        autoPlay
                        muted={muted}
                        loop
                        playsInline
                        onCanPlay={() => setHasVideo(true)}
                        onError={() => setHasVideo(false)}
                        className={`absolute inset-0 w-full h-full object-cover ${hasVideo || isCustomVideo ? 'block' : 'hidden'}`}
                    />

                    {!hasVideo && !isCustomVideo && activeSlide && (
                        <div
                            className={`absolute inset-0 flex items-center justify-end pr-6 sm:pr-14 pointer-events-none ${
                                useCustomPromos || activeIdx > 0 ? 'z-20' : ''
                            }`}
                        >
                            <div
                                className="absolute inset-0"
                                style={{
                                    background:
                                        'radial-gradient(circle at 68% 50%, rgba(202, 76, 18, 0.22) 0%, rgba(15, 17, 21, 0) 68%)',
                                }}
                            />
                            {useCustomPromos ? (
                                <div className="relative z-10 bg-white rounded-xl p-2 border border-white/20">
                                    <img
                                        key={activeSlide.id}
                                        src={activeSlide.media_path}
                                        alt={activeSlide.title}
                                        className="h-[150px] sm:h-[210px] w-auto max-w-[260px] sm:max-w-[320px] object-contain"
                                    />
                                </div>
                            ) : activeIdx === 0 ? (
                                <img
                                    key={activeSlide.id}
                                    src="/images/hero-camera.png"
                                    alt={activeSlide.name}
                                    className="relative z-10 h-[190px] sm:h-[250px] w-auto object-contain animate-kenburns opacity-95 transition-opacity duration-700"
                                />
                            ) : (
                                <div className="relative z-10 bg-white rounded-xl p-3 border border-white/20">
                                    <img
                                        key={activeSlide.id}
                                        src={activeSlide.image_path}
                                        alt={activeSlide.name}
                                        className="h-[150px] sm:h-[200px] w-auto max-w-[240px] sm:max-w-[300px] object-contain"
                                    />
                                </div>
                            )}
                        </div>
                    )}

                    <div
                        className="absolute inset-0 pointer-events-none z-10"
                        style={{
                            background:
                                'linear-gradient(90deg, rgba(15,17,21,0.92) 0%, rgba(15,17,21,0.48) 52%, rgba(15,17,21,0.12) 100%)',
                        }}
                    />

                    <button
                        type="button"
                        onClick={toggleMute}
                        className="absolute top-4 right-4 z-30 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/55 hover:bg-black/75 border border-white/15 text-[11px] font-semibold text-brand-white transition-colors cursor-pointer"
                    >
                        {muted ? (
                            <>
                                <VolumeX className="w-3.5 h-3.5 text-brand-pastel" />
                                <span>Audio Bisu</span>
                            </>
                        ) : (
                            <>
                                <Volume2 className="w-3.5 h-3.5 text-brand-orange" />
                                <span>Audio Aktif</span>
                            </>
                        )}
                    </button>

                    <div className="relative z-20 h-full flex flex-col justify-between p-6 sm:p-8 max-w-xl">
                        {useCustomPromos && activeSlide ? (
                            <>
                                <div className="pt-1 space-y-2">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded bg-brand-orange text-white text-[11px] font-bold uppercase tracking-wider">
                                        PROMO ALORENT
                                    </span>
                                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                                        {activeSlide.title}
                                    </h1>
                                    {activeSlide.subtitle && (
                                        <p className="text-xs sm:text-sm text-brand-pastel/90">{activeSlide.subtitle}</p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-3">
                                        <Link
                                            href={activeSlide.cta_url || '/catalog'}
                                            className="h-8 px-3.5 rounded-xl bg-brand-orange hover:bg-brand-orange-hover text-white text-xs font-semibold inline-flex items-center gap-1"
                                        >
                                            <span>{activeSlide.cta_label || 'Lihat Promo'}</span>
                                            <ArrowRight className="w-3.5 h-3.5" />
                                        </Link>
                                        <a
                                            href={buildWhatsAppUrl(waNumber, `Halo Admin Alorent, saya tertarik promo ${activeSlide.title}.`)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="h-8 px-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold inline-flex items-center gap-1"
                                        >
                                            Tanya WA
                                        </a>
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
                                                        idx === activeIdx ? 'w-5 bg-brand-orange' : 'w-1.5 bg-white/35'
                                                    }`}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="pt-1 space-y-2">
                                    <StockBadge
                                        available={activeSlide?.is_available ?? true}
                                        variant="dark"
                                        label={`Ready ${activeSlide?.stock_qty || 1} ${activeSlide?.unit || 'unit'}`}
                                    />
                                    {activeSlide && (
                                        <Link href={`/items/${activeSlide.slug}`} className="block group">
                                            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white group-hover:text-brand-pastel transition-colors">
                                                {activeSlide.name}
                                            </h1>
                                        </Link>
                                    )}
                                    <p className="text-xs sm:text-sm text-brand-pastel/90 tabular-nums">
                                        <strong className="text-white">{formatRupiah(activeSlide?.daily_price || 250000)}</strong>{' '}
                                        / hari · {businessAddress}
                                    </p>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center gap-2.5">
                                        <Link
                                            href={activeSlide ? `/items/${activeSlide.slug}` : '/catalog'}
                                            className="h-8 px-3.5 rounded-xl bg-brand-orange hover:bg-brand-orange-hover text-white text-xs font-semibold inline-flex items-center gap-1"
                                        >
                                            <span>Lihat Unit</span>
                                            <ArrowRight className="w-3.5 h-3.5" />
                                        </Link>
                                        <a
                                            href={buildWhatsAppUrl(
                                                waNumber,
                                                `Halo Admin Alorent, saya ingin tanya ketersediaan ${activeSlide?.name || 'unit sewa'}.`
                                            )}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="h-8 px-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold inline-flex items-center gap-1"
                                        >
                                            Tanya WA
                                        </a>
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
                                                        idx === activeIdx ? 'w-5 bg-brand-orange' : 'w-1.5 bg-white/35'
                                                    }`}
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                    </div>
                </div>

                {/* Floating Date / Period Picker Bar */}
                <form
                    onSubmit={handleSearchAvailability}
                    className="relative z-30 -mt-5 mx-2 sm:mx-6 bg-white border border-brand-pastel rounded-2xl p-3.5 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
                        <div className="flex items-center gap-2.5">
                            <Calendar className="w-4 h-4 text-brand-orange shrink-0" />
                            <div className="flex-1">
                                <label htmlFor="hero-pickup" className="block text-[10px] font-bold uppercase text-brand-black/60">
                                    Tanggal Ambil
                                </label>
                                <input
                                    id="hero-pickup"
                                    type="date"
                                    min={todayIso}
                                    value={pickupDate}
                                    onChange={(e) => {
                                        setPickupDate(e.target.value);
                                        if (e.target.value && (!returnDate || returnDate <= e.target.value)) {
                                            setReturnDate(addDaysToIso(e.target.value, 1));
                                        }
                                    }}
                                    className="w-full h-8 text-xs font-semibold tabular-nums bg-transparent focus:outline-none"
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-2.5 sm:border-l sm:border-brand-pastel sm:pl-4">
                            <Calendar className="w-4 h-4 text-brand-orange shrink-0" />
                            <div className="flex-1">
                                <label htmlFor="hero-return" className="block text-[10px] font-bold uppercase text-brand-black/60">
                                    Tanggal Kembali
                                </label>
                                <input
                                    id="hero-return"
                                    type="date"
                                    min={pickupDate ? addDaysToIso(pickupDate, 1) : addDaysToIso(todayIso, 1)}
                                    value={returnDate}
                                    onChange={(e) => setReturnDate(e.target.value)}
                                    className="w-full h-8 text-xs font-semibold tabular-nums bg-transparent focus:outline-none"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
                        <span className="text-[11px] text-brand-black/65">
                            Tarif otomatis dihitung &amp; kirim format ke WhatsApp Admin
                        </span>
                        <button
                            type="submit"
                            className="h-9 px-4 rounded-xl bg-brand-orange hover:bg-brand-orange-hover text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                            <span>Cari Alat Tersedia</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </form>
            </section>

            {/* 2. Kategori Peralatan (Quick Navigation) */}
            <section id="collections" className="max-w-7xl mx-auto px-6 pt-9 pb-8 scroll-mt-24">
                <div className="flex items-end justify-between mb-4">
                    <h2 className="text-lg sm:text-xl font-bold text-brand-black">Kategori Peralatan</h2>
                    <Link href="/catalog" className="text-xs font-semibold text-brand-orange hover:underline">
                        Semua Kategori →
                    </Link>
                </div>
                <div className="flex lg:grid lg:grid-cols-6 gap-2.5 overflow-x-auto pb-1 lg:pb-0">
                    {categories.map((cat) => (
                        <Link
                            key={cat.id}
                            href={`/catalog?category=${cat.slug}`}
                            className="shrink-0 lg:shrink bg-white border border-brand-pastel hover:border-brand-orange rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 transition-colors"
                        >
                            <span className="text-xs font-semibold text-brand-black truncate">
                                {cat.name.replace('Comunication', 'Communication')}
                            </span>
                            <span className="px-1.5 py-0.5 rounded-md bg-brand-white border border-brand-pastel text-[10px] font-bold tabular-nums text-brand-black/70">
                                {cat.items_count}
                            </span>
                        </Link>
                    ))}
                </div>
            </section>

            {/* 3. Peralatan Populer (4-Column Grid) */}
            <section className="max-w-7xl mx-auto px-6 pb-12 space-y-4">
                <div className="flex items-end justify-between">
                    <h2 className="text-xl sm:text-2xl font-bold text-brand-black">Peralatan Populer</h2>
                    <Link
                        href="/catalog"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand-orange hover:underline"
                    >
                        <span>Lihat Semua Katalog</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
                    {featuredItems.slice(0, 8).map((item) => (
                        <EquipmentCard key={item.id} item={item} />
                    ))}
                </div>
            </section>

            {/* 4. Paket Siap Syuting (3-Column Grid) */}
            <section id="paket-syuting" className="max-w-7xl mx-auto px-6 pb-12 space-y-5 scroll-mt-24">
                <div className="flex flex-col gap-0.5">
                    <h2 className="text-xl sm:text-2xl font-bold text-brand-black">Paket Siap Syuting</h2>
                    <p className="text-xs sm:text-sm text-brand-black/70">
                        Kombinasi gear lengkap untuk kreator konten, dokumentasi event, hingga produksi komersial.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {SHOOTING_PACKAGES.map((pkg, idx) => (
                        <div
                            key={pkg.name}
                            className="bg-white border border-brand-pastel rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5"
                        >
                            <div className="h-32 bg-[#0F1115] relative flex items-center justify-center p-3">
                                <span className="absolute top-3 left-3 px-2 py-0.5 rounded-md bg-brand-orange text-white text-[10px] font-bold uppercase tracking-wider">
                                    {pkg.tag}
                                </span>
                                {featuredItems[idx]?.image_path ? (
                                    <img
                                        src={featuredItems[idx].image_path}
                                        alt={pkg.name}
                                        className="h-20 w-auto object-contain bg-white rounded-xl p-1.5"
                                    />
                                ) : (
                                    <Sparkles className="w-7 h-7 text-brand-orange" />
                                )}
                            </div>
                            <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                                <div className="space-y-1">
                                    <h3 className="text-sm font-bold text-brand-black">{pkg.name}</h3>
                                    <p className="text-xs text-brand-black/70">{pkg.gear}</p>
                                </div>
                                <div className="flex items-center gap-2 pt-2 border-t border-brand-pastel/70">
                                    <Link
                                        href={`/catalog?q=${encodeURIComponent(pkg.query)}`}
                                        className="flex-1 h-8 rounded-xl border border-brand-pastel bg-white hover:border-brand-orange text-xs font-semibold text-brand-black inline-flex items-center justify-center transition-colors"
                                    >
                                        Lihat Unit
                                    </Link>
                                    <a
                                        href={buildWhatsAppUrl(
                                            waNumber,
                                            `Halo Admin Alorent, saya tertarik dengan ${pkg.name} (${pkg.gear}).`
                                        )}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex-1 h-8 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors"
                                    >
                                        <MessageCircle className="w-3.5 h-3.5" /> Tanya Paket
                                    </a>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* 5. Cara Kerja (3 Langkah) */}
            <section id="cara-kerja" className="max-w-7xl mx-auto px-6 pb-12 space-y-4 scroll-mt-24">
                <h2 className="text-xl font-bold text-brand-black">Cara Kerja Sewa</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {HOW_IT_WORKS.map((item) => (
                        <div key={item.step} className="bg-white border border-brand-pastel rounded-2xl p-4 space-y-1.5">
                            <span className="inline-block text-xs font-extrabold text-brand-orange tabular-nums">
                                {item.step}
                            </span>
                            <h3 className="text-sm font-bold text-brand-black">{item.title}</h3>
                            <p className="text-xs text-brand-black/70 leading-relaxed">{item.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* 6. Tentang Alorent + Keunggulan + Testimoni (Trust Section) */}
            <section id="tentang-alorent" className="max-w-7xl mx-auto px-6 pb-12 space-y-5 scroll-mt-24">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                    <div className="lg:col-span-6 bg-[#0F1115] text-white rounded-2xl p-6 flex flex-col justify-between gap-4">
                        <div className="space-y-2">
                            <h2 className="text-lg font-bold">Tentang Alorent Camera Rental</h2>
                            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
                                <strong className="text-white">{businessAddress}</strong> menyediakan sewa kamera,
                                lensa, gimbal, audio, dan lighting terawat. Setiap unit dicek sensor &amp; kelengkapan
                                sebelum serah terima, buka setiap hari pukul{' '}
                                <span className="tabular-nums">08.00–21.00 WIB</span>.
                            </p>
                        </div>
                        <div>
                            <Link
                                href="/kontak-admin"
                                className="h-8 px-4 rounded-xl border border-white/25 hover:border-white text-xs font-semibold text-white inline-flex items-center transition-colors"
                            >
                                Info Studio
                            </Link>
                        </div>
                    </div>

                    <div className="lg:col-span-6 bg-white border border-brand-pastel rounded-2xl p-5 flex flex-col justify-between gap-3">
                        {TRUST_POINTS.map(({ icon: Icon, title, desc }) => (
                            <div key={title} className="flex items-start gap-3">
                                <Icon className="w-5 h-5 text-brand-orange shrink-0 mt-0.5" />
                                <div>
                                    <h3 className="text-xs font-bold text-brand-black">{title}</h3>
                                    <p className="text-xs text-brand-black/70">{desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {TESTIMONIALS.map((t) => (
                        <div
                            key={t.author}
                            className="bg-white border border-brand-pastel rounded-2xl p-4 flex flex-col justify-between gap-2"
                        >
                            <p className="text-xs text-brand-black/85 leading-relaxed">“{t.quote}”</p>
                            <div className="text-xs font-bold text-brand-black">
                                {t.author} <span className="font-normal text-brand-black/60">· {t.role}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* 7. Final CTA Banner (Minimalis) */}
            <section className="w-full bg-brand-orange text-white py-5">
                <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h3 className="text-sm font-bold">Butuh rekomendasi gear atau cek jadwal hari ini?</h3>
                        <p className="text-xs text-white/85 tabular-nums">
                            Admin Alorent (08.00–21.00 WIB) · Respon cepat &lt; 5 menit.
                        </p>
                    </div>
                    <a
                        href={buildWhatsAppUrl(waNumber, 'Halo Admin Alorent, saya ingin konsultasi sewa alat.')}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-9 px-4 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
                    >
                        <MessageCircle className="w-3.5 h-3.5" /> Tanya Via WhatsApp
                    </a>
                </div>
            </section>
        </PortalLayout>
    );
}
