import { Head, Link, router } from '@inertiajs/react';
import { Calendar, Camera, Check, ChevronRight, MessageCircle, Minus, Plus, ShieldCheck, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import EquipmentCard from '../Components/EquipmentCard';
import PortalLayout from '../Components/PortalLayout';
import { useCart } from '../context/CartContext';
import { formatRupiah } from '../lib/format';

export default function ItemDetail({ item, relatedItems = [] }) {
    const { addItem } = useCart();
    const [qty, setQty] = useState(1);
    const [days, setDays] = useState(1);
    const [startDate, setStartDate] = useState('');
    const [added, setAdded] = useState(false);
    const [activeTab, setActiveTab] = useState('detail');

    const maxStock = Math.max(1, Number(item.stock_qty) || 1);
    const subtotal = item.daily_price * qty * days;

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
        { label: 'Kode Unit', value: item.item_code || '-' },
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
                <nav className="flex items-center gap-2 text-xs font-medium text-[#3A4950]/70">
                    <Link href="/catalog" className="hover:text-[#CA4C12]">
                        Katalog
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5" />
                    {item.category && (
                        <>
                            <Link href={`/catalog?category=${item.category.slug}`} className="hover:text-[#CA4C12]">
                                {item.category.name}
                            </Link>
                            <ChevronRight className="w-3.5 h-3.5" />
                        </>
                    )}
                    <span className="text-[#3A4950] font-semibold truncate">{item.name}</span>
                </nav>

                {/* Top Product Hero: Photo (7/12) + Calculator (5/12) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                    <div className="lg:col-span-7">
                        <div className="bg-white border border-[#E1DAD0] rounded-lg p-6">
                            <div className="aspect-[4/3] bg-[#FAFAF9] border border-[#E1DAD0] rounded flex items-center justify-center overflow-hidden">
                                {item.image_path ? (
                                    <img
                                        src={item.image_path}
                                        alt={item.name}
                                        className="w-full h-full object-contain p-6"
                                    />
                                ) : (
                                    <div className="flex flex-col items-center gap-2 text-[#3A4950]/35">
                                        <Camera className="w-16 h-16" />
                                        <span className="text-xs font-semibold tabular-nums">
                                            {item.item_code || 'ALORENT'}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-5 space-y-4">
                        <div className="bg-white border border-[#E1DAD0] rounded-lg p-6 space-y-5">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="px-2.5 py-1 rounded text-xs font-semibold bg-[#E1DAD0]/50 text-[#3A4950]">
                                    {item.category?.name}
                                </span>
                                {item.item_code && (
                                    <span className="px-2.5 py-1 rounded text-xs font-mono font-semibold border border-[#E1DAD0] text-[#3A4950]/75 tabular-nums">
                                        {item.item_code}
                                    </span>
                                )}
                                <span
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold ${
                                        item.is_available
                                            ? 'bg-[#ECFDF5] text-[#059669]'
                                            : 'bg-[#FEF2F2] text-[#DC2626]'
                                    }`}
                                >
                                    <span
                                        className={`w-1.5 h-1.5 rounded-full ${
                                            item.is_available ? 'bg-[#059669]' : 'bg-[#DC2626]'
                                        }`}
                                    />
                                    {item.is_available ? `Tersedia • ${item.stock_qty} ${item.unit}` : 'Sedang Disewa'}
                                </span>
                            </div>

                            <div>
                                <h1 className="text-2xl font-bold tracking-tight text-[#3A4950]">{item.name}</h1>
                                <div className="mt-2 flex items-baseline gap-1.5">
                                    <span className="text-3xl font-bold text-[#CA4C12] tabular-nums">
                                        {formatRupiah(item.daily_price)}
                                    </span>
                                    <span className="text-sm text-[#3A4950]/70">/ hari</span>
                                </div>
                            </div>

                            {/* Calculator Controls */}
                            <div className="pt-4 border-t border-[#E1DAD0] space-y-4">
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-[#3A4950] mb-1.5">
                                            Jumlah ({item.unit})
                                        </label>
                                        <div className="flex items-center justify-between h-10 px-2 bg-[#FAFAF9] border border-[#E1DAD0] rounded">
                                            <button
                                                type="button"
                                                onClick={() => setQty((q) => Math.max(1, q - 1))}
                                                className="w-7 h-7 flex items-center justify-center rounded bg-white border border-[#E1DAD0] cursor-pointer"
                                            >
                                                <Minus className="w-3.5 h-3.5" />
                                            </button>
                                            <span className="text-sm font-bold tabular-nums">{qty}</span>
                                            <button
                                                type="button"
                                                onClick={() => setQty((q) => Math.min(maxStock, q + 1))}
                                                className="w-7 h-7 flex items-center justify-center rounded bg-white border border-[#E1DAD0] text-[#CA4C12] cursor-pointer"
                                            >
                                                <Plus className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-[#3A4950] mb-1.5">
                                            Durasi Sewa (Hari)
                                        </label>
                                        <div className="flex items-center justify-between h-10 px-2 bg-[#FAFAF9] border border-[#E1DAD0] rounded">
                                            <button
                                                type="button"
                                                onClick={() => setDays((d) => Math.max(1, d - 1))}
                                                className="w-7 h-7 flex items-center justify-center rounded bg-white border border-[#E1DAD0] cursor-pointer"
                                            >
                                                <Minus className="w-3.5 h-3.5" />
                                            </button>
                                            <span className="text-sm font-bold tabular-nums">{days} Hari</span>
                                            <button
                                                type="button"
                                                onClick={() => setDays((d) => Math.min(90, d + 1))}
                                                className="w-7 h-7 flex items-center justify-center rounded bg-white border border-[#E1DAD0] text-[#CA4C12] cursor-pointer"
                                            >
                                                <Plus className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-[#3A4950] mb-1.5">
                                        Tanggal Mulai Sewa (Opsional)
                                    </label>
                                    <div className="relative">
                                        <Calendar className="w-4 h-4 text-[#CA4C12] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                        <input
                                            type="date"
                                            value={startDate}
                                            onChange={(e) => setStartDate(e.target.value)}
                                            className="w-full h-10 pl-10 pr-3 text-sm bg-[#FAFAF9] border border-[#E1DAD0] rounded focus:outline-none focus:border-[#CA4C12]"
                                        />
                                    </div>
                                </div>

                                <div className="p-4 rounded bg-[#E1DAD0]/35 border border-[#E1DAD0] flex items-center justify-between">
                                    <div>
                                        <div className="text-xs font-bold text-[#3A4950]">Estimasi Subtotal</div>
                                        <div className="text-[11px] text-[#3A4950]/70 tabular-nums">
                                            {qty} {item.unit} × {days} hari × {formatRupiah(item.daily_price)}
                                        </div>
                                    </div>
                                    <div className="text-xl font-bold text-[#CA4C12] tabular-nums">
                                        {formatRupiah(subtotal)}
                                    </div>
                                </div>

                                <div className="space-y-2.5 pt-1">
                                    <button
                                        type="button"
                                        disabled={!item.is_available}
                                        onClick={handleAddToCart}
                                        className={`w-full h-11 rounded text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                                            !item.is_available
                                                ? 'bg-[#E1DAD0] text-[#3A4950]/50 cursor-not-allowed'
                                                : added
                                                ? 'bg-[#059669] text-white'
                                                : 'bg-[#CA4C12] hover:bg-[#B03F0D] text-[#FAFAF9]'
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
                                        className="w-full h-11 rounded bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                                    >
                                        <MessageCircle className="w-4 h-4" />
                                        <span>Sewa Langsung via WhatsApp</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white border border-[#E1DAD0] rounded-lg p-4 flex items-start gap-3 text-xs text-[#3A4950]/80">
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
                    <div className="border-b border-[#E1DAD0] flex items-center gap-6">
                        <button
                            type="button"
                            onClick={() => setActiveTab('detail')}
                            className={`pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                                activeTab === 'detail'
                                    ? 'border-[#3A4950] text-[#3A4950]'
                                    : 'border-transparent text-[#3A4950]/60 hover:text-[#3A4950]'
                            }`}
                        >
                            Product detail
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('kelengkapan')}
                            className={`pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                                activeTab === 'kelengkapan'
                                    ? 'border-[#3A4950] text-[#3A4950]'
                                    : 'border-transparent text-[#3A4950]/60 hover:text-[#3A4950]'
                            }`}
                        >
                            Kelengkapan (1)
                        </button>
                    </div>

                    {activeTab === 'detail' ? (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                            {/* Left: DESCRIPTION */}
                            <div className="lg:col-span-7 space-y-3">
                                <h2 className="text-xs font-bold uppercase tracking-wider text-[#3A4950]">
                                    DESCRIPTION
                                </h2>
                                <p className="text-sm text-[#3A4950]/85 leading-relaxed">
                                    {item.description ||
                                        `${item.name} tersedia untuk kebutuhan produksi foto dan video di Studio Alorent.`}
                                </p>
                                {featureBullets.length > 0 && (
                                    <ul className="space-y-1.5 text-sm text-[#3A4950]/85 pt-1">
                                        {featureBullets.map((line, i) => (
                                            <li key={i} className="leading-relaxed">
                                                - {line}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>

                            {/* Right: SPECIFICATIONS Table */}
                            <div className="lg:col-span-5 space-y-3">
                                <h2 className="text-xs font-bold uppercase tracking-wider text-[#3A4950]">
                                    SPECIFICATIONS
                                </h2>
                                <div className="bg-white border border-[#E1DAD0] rounded-lg overflow-hidden divide-y divide-[#E1DAD0]">
                                    {baseSpecRows.map((row, idx) => (
                                        <div key={idx} className="grid grid-cols-12 px-4 py-3 text-xs sm:text-sm gap-3">
                                            <div className="col-span-5 text-[#3A4950]/65 font-medium">{row.label}</div>
                                            <div className="col-span-7 text-[#3A4950] font-semibold tabular-nums">
                                                {row.value}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-white border border-[#E1DAD0] rounded-lg p-6 max-w-2xl space-y-3">
                            <h2 className="text-xs font-bold uppercase tracking-wider text-[#3A4950]">
                                KELENGKAPAN PAKET SEWA
                            </h2>
                            <ul className="space-y-2 text-sm text-[#3A4950]/85">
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
                    <section className="pt-8 border-t border-[#E1DAD0]">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold tracking-tight text-[#3A4950]">
                                Produk Terkait di Kategori {item.category?.name}
                            </h2>
                            <Link
                                href={item.category ? `/catalog?category=${item.category.slug}` : '/catalog'}
                                className="text-xs font-semibold text-[#CA4C12] hover:underline"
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
