import { Head, Link, router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import EquipmentCard from '../Components/EquipmentCard';
import PortalLayout from '../Components/PortalLayout';
import StockBadge from '../Components/StockBadge';
import { formatRupiah } from '../lib/format';

export default function CatalogHome({ categories = [], items = [], promotions = [], filters = {} }) {
    const [slideIdx, setSlideIdx] = useState(0);

    const useCustomPromos = promotions.length > 0;
    const showcaseSlides = useCustomPromos ? promotions : items.filter((i) => i.image_path).slice(0, 3);
    const activeSlide = showcaseSlides[slideIdx] || items[0];

    const applyFilters = (nextParams) => {
        const merged = {
            q: filters.q || '',
            category: filters.category || '',
            sort: filters.sort || 'popular',
            ...nextParams,
        };

        const clean = {};
        if (merged.q) clean.q = merged.q;
        if (merged.category && merged.category !== 'semua') clean.category = merged.category;
        if (merged.sort && merged.sort !== 'popular') clean.sort = merged.sort;

        router.get('/catalog', clean, { preserveState: true, preserveScroll: true });
    };

    const activeCategory = filters.category || 'semua';

    return (
        <PortalLayout initialSearch={filters.q || ''}>
            <Head title="Katalog Alat" />

            <div className="max-w-[1280px] mx-auto px-6 pt-6 pb-20 flex flex-col gap-6">
                {/* Featured Equipment Carousel Banner (Seamless dark studio, zero gray box) */}
                {activeSlide && (
                    <section className="relative w-full h-[240px] sm:h-[280px] rounded-lg bg-[#0F1115] overflow-hidden border border-brand-pastel">
                        <div
                            className={`absolute inset-y-0 right-0 w-full sm:w-1/2 flex items-center justify-center sm:pr-14 pointer-events-none ${
                                useCustomPromos || slideIdx > 0 ? 'z-20' : ''
                            }`}
                        >
                            <div
                                className="absolute inset-0 pointer-events-none"
                                style={{
                                    background:
                                        'radial-gradient(circle at 60% 50%, rgba(202, 76, 18, 0.16) 0%, rgba(15, 17, 21, 0) 68%)',
                                }}
                            />
                            {useCustomPromos ? (
                                activeSlide.media_type === 'video' ? (
                                    <video
                                        src={activeSlide.media_path}
                                        autoPlay
                                        muted
                                        loop
                                        playsInline
                                        className="relative z-10 h-[170px] sm:h-[220px] w-auto rounded-lg object-cover"
                                    />
                                ) : (
                                    <div className="relative z-10 bg-white rounded-lg p-2.5 border border-white/20">
                                        <img
                                            src={activeSlide.media_path}
                                            alt={activeSlide.title}
                                            className="h-[140px] sm:h-[180px] w-auto max-w-[220px] sm:max-w-[260px] object-contain"
                                        />
                                    </div>
                                )
                            ) : slideIdx === 0 ? (
                                <img
                                    src="/images/hero-camera.png"
                                    alt={activeSlide.name}
                                    className="relative z-10 h-[170px] sm:h-[210px] w-auto object-contain opacity-95"
                                />
                            ) : (
                                <div className="relative z-10 bg-white rounded-lg p-2.5 border border-white/20">
                                    <img
                                        src={activeSlide.image_path}
                                        alt={activeSlide.name}
                                        className="h-[140px] sm:h-[180px] w-auto max-w-[220px] sm:max-w-[260px] object-contain"
                                    />
                                </div>
                            )}
                        </div>
                        <div
                            className="absolute inset-0 pointer-events-none z-10"
                            style={{
                                background:
                                    'linear-gradient(90deg, rgba(15,17,21,0.94) 0%, rgba(15,17,21,0.55) 55%, rgba(15,17,21,0.12) 100%)',
                            }}
                        />

                        {showcaseSlides.length > 1 && (
                            <>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setSlideIdx((prev) => (prev - 1 + showcaseSlides.length) % showcaseSlides.length)
                                    }
                                    aria-label="Slide sebelumnya"
                                    className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white hover:bg-brand-white text-brand-black flex items-center justify-center cursor-pointer"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setSlideIdx((prev) => (prev + 1) % showcaseSlides.length)}
                                    aria-label="Slide berikutnya"
                                    className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white hover:bg-brand-white text-brand-black flex items-center justify-center cursor-pointer"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </>
                        )}

                        <div className="relative z-20 h-full flex flex-col justify-end p-6 sm:pl-14 max-w-xl gap-2.5">
                            {useCustomPromos ? (
                                <>
                                    <span className="inline-flex self-start px-2 py-0.5 rounded bg-brand-orange text-white text-[11px] font-bold uppercase tracking-wider">
                                        PROMO
                                    </span>
                                    <Link href={activeSlide.cta_url || '/catalog'}>
                                        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white hover:text-brand-pastel">
                                            {activeSlide.title}
                                        </h1>
                                    </Link>
                                    {activeSlide.subtitle && (
                                        <p className="text-xs sm:text-sm text-brand-pastel/85">{activeSlide.subtitle}</p>
                                    )}
                                </>
                            ) : (
                                <>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <StockBadge
                                            available={activeSlide.is_available}
                                            variant="dark"
                                            label={`Ready ${activeSlide.stock_qty} ${activeSlide.unit}`}
                                        />
                                    </div>

                                    <Link href={`/items/${activeSlide.slug}`}>
                                        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white hover:text-brand-pastel">
                                            {activeSlide.name} ·{' '}
                                            <span className="text-brand-orange tabular-nums">
                                                {formatRupiah(activeSlide.daily_price)}/hr
                                            </span>
                                        </h1>
                                    </Link>
                                </>
                            )}

                            {showcaseSlides.length > 1 && (
                                <div className="flex items-center gap-1.5">
                                    {showcaseSlides.map((s, idx) => (
                                        <button
                                            key={s.id}
                                            type="button"
                                            onClick={() => setSlideIdx(idx)}
                                            aria-label={`Slide ${idx + 1}`}
                                            className={`h-1.5 rounded-full transition-all cursor-pointer ${
                                                idx === slideIdx ? 'w-5 bg-brand-orange' : 'w-1.5 bg-white/40'
                                            }`}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {/* Main Catalog Workspace: 240px Left Sidebar + Fluid Right Content */}
                <div className="flex flex-col lg:flex-row items-start gap-7">
                    <aside className="w-full lg:w-[240px] shrink-0 flex flex-col gap-2">
                        <h2 className="text-[11px] font-semibold uppercase tracking-wider text-brand-black/65 px-2 mb-1">
                            KATEGORI
                        </h2>
                        <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
                            <button
                                type="button"
                                onClick={() => applyFilters({ category: 'semua' })}
                                className={`shrink-0 lg:w-full flex items-center justify-between rounded px-3.5 py-2.5 text-[13px] transition-colors cursor-pointer ${
                                    activeCategory === 'semua'
                                        ? 'bg-brand-black text-white font-semibold'
                                        : 'bg-white border border-brand-pastel/60 hover:bg-brand-pastel/25 text-brand-black font-medium'
                                }`}
                            >
                                <span>Semua</span>
                                <ChevronRight className="w-4 h-4 opacity-70 hidden lg:block" />
                            </button>

                            {categories.map((cat) => {
                                const isActive = activeCategory === cat.slug;
                                return (
                                    <button
                                        key={cat.id}
                                        type="button"
                                        onClick={() => applyFilters({ category: cat.slug })}
                                        className={`shrink-0 lg:w-full flex items-center justify-between rounded px-3.5 py-2.5 text-[13px] transition-colors cursor-pointer ${
                                            isActive
                                                ? 'bg-brand-black text-white font-semibold'
                                                : 'bg-white border border-brand-pastel/60 hover:bg-brand-pastel/25 text-brand-black font-medium'
                                        }`}
                                    >
                                        <span className="truncate">{cat.name}</span>
                                        <ChevronRight className="w-4 h-4 opacity-60 hidden lg:block shrink-0" />
                                    </button>
                                );
                            })}
                        </nav>
                    </aside>

                    <div className="flex-1 w-full flex flex-col gap-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="text-[13px] text-brand-black/75 tabular-nums">
                                <strong className="text-brand-black">{items.length} Item</strong>
                                {filters.q ? ` · Pencarian "${filters.q}"` : ''}
                            </div>

                            <div className="flex items-center gap-2">
                                {(filters.q || (filters.category && filters.category !== 'semua')) && (
                                    <button
                                        type="button"
                                        onClick={() => router.get('/catalog')}
                                        className="px-3 py-1.5 rounded border border-brand-pastel bg-white text-xs font-semibold text-brand-orange cursor-pointer"
                                    >
                                        Reset
                                    </button>
                                )}

                                <select
                                    value={filters.sort || 'popular'}
                                    onChange={(e) => applyFilters({ sort: e.target.value })}
                                    className="h-9 px-3 text-xs font-semibold bg-white border border-brand-pastel rounded text-brand-black focus:outline-none focus:border-brand-orange cursor-pointer"
                                >
                                    <option value="popular">Urutkan: Tersedia</option>
                                    <option value="price_asc">Harga: Terendah</option>
                                    <option value="price_desc">Harga: Tertinggi</option>
                                    <option value="name_asc">Nama: A - Z</option>
                                </select>
                            </div>
                        </div>

                        {items.length === 0 ? (
                            <div className="bg-white border border-brand-pastel rounded-[8px] p-12 text-center">
                                <p className="text-sm font-semibold text-brand-black">Alat tidak ditemukan.</p>
                                <p className="text-xs text-brand-black/65 mt-1">
                                    Coba kata kunci lain atau pilih kategori lainnya.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                {items.map((item) => (
                                    <EquipmentCard key={item.id} item={item} />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </PortalLayout>
    );
}
