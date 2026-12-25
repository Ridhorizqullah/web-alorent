import { Head, Link, router } from '@inertiajs/react';
import { Calendar, Camera, Check, ChevronRight, MessageCircle, Minus, Plus, ShieldCheck, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import EquipmentCard from '../Components/EquipmentCard';
import PortalLayout from '../Components/PortalLayout';
import StockBadge from '../Components/StockBadge';
import { useCart } from '../context/CartContext';
import { calculateRentalSubtotal, formatRupiah, getEffectiveDailyPrice } from '../lib/format';

export default function ItemDetail({ item, relatedItems = [] }) {
    const { addItem } = useCart();
    const [qty, setQty] = useState(1);
    const [days, setDays] = useState(1);
    const [startDate, setStartDate] = useState('');
    const [added, setAdded] = useState(false);
    const [activeTab, setActiveTab] = useState('detail');

    const maxStock = Math.max(1, Number(item.stock_qty) || 1);
    const effectivePrice = getEffectiveDailyPrice(item);
    const subtotal = calculateRentalSubtotal(effectivePrice, qty, days);

    const rawSpecLines = (item.specifications || '')
        .split('\n')
        .map((line) => line.replace(/^[-•]\s*/, '').trim())
        .filter(Boolean);

    // Split "Key: Value" lines into structured spec table rows; keep plain lines for Description bullets
    const keyValueSpecs = [];
    const featureBullets = [];
    for (const line of rawSpecLines) {
        const colonIdx = line.indexOf(':');
        if (colonIdx > 0 && colonIdx < 36) {
            keyValueSpecs.push({
                label: line.slice(0, colonIdx).trim(),
                value: line.slice(colonIdx + 1).trim(),
            });
        } else {
            featureBullets.push(line);
        }
    }

    const baseSpecRows = [
        { label: 'Category', value: item.category?.name || '-' },
        { label: 'Rental Type', value: item.unit === 'Set' || item.unit === 'Pack' ? 'Paket / Set' : 'Satuan' },
        { label: 'Stok Tersedia', value: `${item.stock_qty} ${item.unit}` },
        ...keyValueSpecs,
    ];

    const handleAddToCart = () => {
        if (!item.is_available) return;
        addItem(item, qty, days, startDate || null);
        setAdded(true);
        setTimeout(() => setAdded(false), 1500);
    };

    const handleDirectCheckout = () => {
        if (!item.is_available) return;
        addItem(item, qty, days, startDate || null);
        router.visit('/checkout');
    };

    return (
        <PortalLayout>
            <Head title={item.name} />

            <div className="max-w-[1280px] mx-auto px-6 py-8 space-y-10">
                {/* Breadcrumb */}
                <nav className="flex items-center gap-2 text-xs font-medium text-brand-black/70">
                    <Link href="/catalog" className="hover:text-brand-orange">
                        Katalog
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    {item.category && (
                        <>
                            <Link href={`/catalog?category=${item.category.slug}`} className="hover:text-brand-orange">
                                {item.category.name}
                            </Link>
                            <ChevronRight className="w-3.5 h-3.5" />
                        </>
                    )}
                    <span className="text-brand-black font-semibold truncate">{item.name}</span>
                </nav>

                {/* Top Product Hero: Photo (7/12) + Calculator (5/12) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    <div className="lg:col-span-7">
                        <div className="bg-white border border-brand-pastel rounded-2xl p-6">
                            <div className="aspect-4/3 bg-brand-white border border-brand-pastel rounded-xl flex items-center justify-center overflow-hidden">
                                {item.image_path ? (
                                    <img
                                        src={item.image_path}
                                        alt={item.name}
                                        className="w-full h-full object-contain p-6"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center gap-2 text-brand-black/35">
                                        <Camera className="w-16 h-16" />
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-5 space-y-4">
                        <div className="bg-white border border-brand-pastel rounded-2xl p-6 space-y-5">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-brand-pastel/50 text-brand-black">
                                    {item.category?.name}
                                </span>
                                {item.is_new && (
                                    <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-[#0EA5E9] text-white">
                                        NEW
                                    </span>
                                )}
                                {Number(item.discount_percent) > 0 && (
                                    <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-[#FACC15] text-[#111827] tabular-nums">
                                        DISKON {item.discount_percent}%
                                    </span>
                                )}
                                <StockBadge
                                    available={item.is_available}
                                    label={item.is_available ? `Tersedia • ${item.stock_qty} ${item.unit}` : 'Sedang Disewa'}
                                    className="px-2.5 py-1 text-xs"
                                />
                            </div>

                            <div>
                                <h1 className="text-2xl font-bold tracking-tight text-brand-black">{item.name}</h1>
                                <div className="mt-2 flex items-baseline gap-2 flex-wrap">
                                    <span className="text-3xl font-bold text-brand-orange tabular-nums">
                                        {formatRupiah(effectivePrice)}
                                    </span>
                                    <span className="text-sm text-brand-black/70">/ hari</span>
                                    {effectivePrice < Number(item.daily_price) && (
                                        <span className="text-sm text-brand-black/45 line-through tabular-nums">
                                            {formatRupiah(item.daily_price)}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Calculator Controls */}
                            <div className="pt-4 border-t border-brand-pastel space-y-4">
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-brand-black mb-1.5">
                                            Jumlah ({item.unit})
                                        </label>
                                        <div className="flex items-center justify-between h-10 px-2 bg-brand-white border border-brand-pastel rounded-xl">
                                            <button
                                                type="button"
                                                onClick={() => setQty((q) => Math.max(1, q - 1))}
                                                className="w-7 h-7 flex items-center justify-center rounded-lg bg-white border border-brand-pastel cursor-pointer"
                                            >
                                                <Minus className="w-3.5 h-3.5" />
                                            </button>
                                            <span className="text-sm font-bold tabular-nums">{qty}</span>
                                            <button
                                                type="button"
                                                onClick={() => setQty((q) => Math.min(maxStock, q + 1))}
                                                className="w-7 h-7 flex items-center justify-center rounded-lg bg-white border border-brand-pastel text-brand-orange cursor-pointer"
                                            >
                                                <Plus className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-brand-black mb-1.5">
                                            Durasi Sewa (Hari)
                                        </label>
                                        <div className="flex items-center justify-between h-10 px-2 bg-brand-white border border-brand-pastel rounded-xl">
                                            <button
                                                type="button"
                                                onClick={() => setDays((d) => Math.max(1, d - 1))}
                                                className="w-7 h-7 flex items-center justify-center rounded-lg bg-white border border-brand-pastel cursor-pointer"
                                            >
                                                <Minus className="w-3.5 h-3.5" />
                                            </button>
                                            <span className="text-sm font-bold tabular-nums">{days} Hari</span>
                                            <button
                                                type="button"
                                                onClick={() => setDays((d) => Math.min(90, d + 1))}
                                                className="w-7 h-7 flex items-center justify-center rounded-lg bg-white border border-brand-pastel text-brand-orange cursor-pointer"
                                            >
                                                <Plus className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-brand-black mb-1.5">
                                        Tanggal Mulai Sewa (Opsional)
                                    </label>
                                    <div className="relative">
                                        <Calendar className="w-4 h-4 text-brand-orange absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                        <input
                                            type="date"
                                            value={startDate}
                                            onChange={(e) => setStartDate(e.target.value)}
                                            className="w-full h-10 pl-10 pr-3 text-sm bg-brand-white border border-brand-pastel rounded-xl focus:outline-none focus:border-brand-orange"
                                        />
                                    </div>
                                </div>

                                <div className="p-4 rounded-xl bg-brand-pastel/35 border border-brand-pastel flex items-center justify-between">
                                    <div>
                                        <div className="text-xs font-bold text-brand-black">Estimasi Subtotal</div>
                                        <div className="text-[11px] text-brand-black/70 tabular-nums">
                                            {qty} {item.unit} × {days} hari × {formatRupiah(effectivePrice)}
                                        </div>
                                    </div>
                                    <div className="text-xl font-bold text-brand-orange tabular-nums">
                                        {formatRupiah(subtotal)}
                                    </div>
                                </div>

                                <div className="space-y-2.5 pt-1">
                                    <button
                                        type="button"
                                        disabled={!item.is_available}
                                        onClick={handleAddToCart}
                                        className={`w-full h-11 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                                            !item.is_available
                                                ? 'bg-brand-pastel text-brand-black/50 cursor-not-allowed'
                                                : added
                                                ? 'bg-[#059669] text-white'
                                                : 'bg-brand-orange hover:bg-brand-orange-hover text-brand-white'
                                        }`}
                                    >
                                        {added ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                                        <span>
                                            {!item.is_available
                                                ? 'Unit Sedang Tidak Tersedia'
                                                : added
                                                ? 'Berhasil Ditambahkan ke Keranjang'
                                                : 'Tambah ke Keranjang'}
                                        </span>
                                    </button>

                                    <button
                                        type="button"
                                        disabled={!item.is_available}
                                        onClick={handleDirectCheckout}
                                        className="w-full h-11 rounded-xl bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                                    >
                                        <MessageCircle className="w-4 h-4" />
                                        <span>Sewa Langsung via WhatsApp</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white border border-brand-pastel rounded-2xl p-4 flex items-start gap-3 text-xs text-brand-black/80">
                            <ShieldCheck className="w-5 h-5 text-[#059669] shrink-0" />
                            <span>
                                Tanpa pembayaran online di website — konfirmasi ketersediaan jadwal &amp; pembayaran
                                dilakukan langsung bersama Admin Alorent di WhatsApp.
                            </span>
                        </div>
                    </div>
                </div>

                {/* BSM Rental Style Tabs: Product detail | Kelengkapan */}
                <section className="space-y-6">
                    <div className="border-b border-brand-pastel flex items-center gap-6">
                        <button
                            type="button"
                            onClick={() => setActiveTab('detail')}
                            className={`pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                                activeTab === 'detail'
                                    ? 'border-brand-black text-brand-black'
                                    : 'border-transparent text-brand-black/60 hover:text-brand-black'
                            }`}
                        >
                            Product detail
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('kelengkapan')}
                            className={`pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                                activeTab === 'kelengkapan'
                                    ? 'border-brand-black text-brand-black'
                                    : 'border-transparent text-brand-black/60 hover:text-brand-black'
                            }`}
                        >
                            Kelengkapan (1)
                        </button>
                    </div>

                    {activeTab === 'detail' ? (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                            {/* Left: DESCRIPTION */}
                            <div className="lg:col-span-7 space-y-3">
                                <h2 className="text-xs font-bold uppercase tracking-wider text-brand-black">
                                    DESCRIPTION
                                </h2>
                                <p className="text-sm text-brand-black/85 leading-relaxed">
                                    {item.description ||
                                        `${item.name} tersedia untuk kebutuhan produksi foto dan video di Studio Alorent.`}
                                </p>
                                {featureBullets.length > 0 && (
                                    <ul className="space-y-1.5 text-sm text-brand-black/85 pt-1">
                                        {featureBullets.map((line, i) => (
                                            <li key={i} className="leading-relaxed">
                                                - {line}
                                            </li>
                                        ))}
                                    </ul>
                                )}

                                {Array.isArray(item.images) && item.images.length > 0 && (
                                    <div className="pt-4 space-y-2.5">
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-brand-black/75">
                                            GALERI FOTO UNIT
                                        </h3>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                            {item.images.map((img) => (
                                                <a
                                                    key={img.id}
                                                    href={img.image_path}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="block aspect-4/3 rounded-xl overflow-hidden bg-white border border-brand-pastel hover:border-brand-orange transition-colors"
                                                >
                                                    <img
                                                        src={img.image_path}
                                                        alt={img.caption || item.name}
                                                        loading="lazy"
                                                        className="w-full h-full object-cover"
                                                    />
                                                </a>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Right: SPECIFICATIONS Table */}
                            <div className="lg:col-span-5 space-y-3">
                                <h2 className="text-xs font-bold uppercase tracking-wider text-brand-black">
                                    SPECIFICATIONS
                                </h2>
                                <div className="bg-white border border-brand-pastel rounded-2xl overflow-hidden divide-y divide-brand-pastel">
                                    {baseSpecRows.map((row, idx) => (
                                        <div key={idx} className="grid grid-cols-12 px-4 py-3 text-xs sm:text-sm gap-3">
                                            <div className="col-span-5 text-brand-black/65 font-medium">{row.label}</div>
                                            <div className="col-span-7 text-brand-black font-semibold tabular-nums">
                                                {row.value}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white border border-brand-pastel rounded-2xl p-6 max-w-2xl space-y-3">
                            <h2 className="text-xs font-bold uppercase tracking-wider text-brand-black">
                                KELENGKAPAN PAKET SEWA
                            </h2>
                            <ul className="space-y-2 text-sm text-brand-black/85">
                                <li>- 1x {item.name} ({item.unit})</li>
                                <li>- Baterai / Kabel daya standar bawaan unit</li>
                                <li>- Tas / hardcase pelindung untuk pengiriman &amp; pickup aman</li>
                                <li>- QC kebersihan sensor &amp; fungsi sebelum serah terima di studio</li>
                            </ul>
                        </div>
                    )}
                </section>

                {/* Related Items */}
                {relatedItems.length > 0 && (
                    <section className="pt-8 border-t border-brand-pastel">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold tracking-tight text-brand-black">
                                Produk Terkait di Kategori {item.category?.name}
                            </h2>
                            <Link
                                href={item.category ? `/catalog?category=${item.category.slug}` : '/catalog'}
                                className="text-xs font-semibold text-brand-orange hover:underline"
                            >
                                Lihat Semua →
                            </Link>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {relatedItems.map((rel) => (
                                <EquipmentCard key={rel.id} item={rel} />
                            ))}
                        </div>
                    </section>
                )}
            </div>
        </PortalLayout>
    );
}
