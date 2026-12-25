import { Link } from '@inertiajs/react';
import { Camera, Check, Plus } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { formatRupiah, getEffectiveDailyPrice } from '../lib/format';
import StockBadge from './StockBadge';

export default function EquipmentCard({ item }) {
    const { addItem } = useCart();
    const [added, setAdded] = useState(false);

    const discountPercent = Number(item.discount_percent) || 0;
    const effectivePrice = getEffectiveDailyPrice(item);
    const hasDiscount = discountPercent > 0 && effectivePrice < Number(item.daily_price);

    const handleAdd = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!item.is_available) return;
        addItem(item, 1);
        setAdded(true);
        setTimeout(() => setAdded(false), 1200);
    };

    return (
        <div className="bg-white border border-brand-pastel rounded-2xl p-3.5 flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-black/45">
            <Link href={`/items/${item.slug}`} className="block group">
                <div className="relative aspect-4/3 bg-white border border-brand-pastel/80 rounded-xl overflow-hidden mb-3">
                    <div className="absolute top-2 left-2 z-10 flex flex-col items-start gap-1">
                        <StockBadge available={item.is_available} />
                        {item.is_new && (
                            <span className="px-2 py-0.5 rounded-md bg-[#0EA5E9] text-white text-[10px] font-bold uppercase tracking-wider">
                                NEW
                            </span>
                        )}
                        {hasDiscount && (
                            <span className="px-2 py-0.5 rounded-md bg-[#FACC15] text-[#111827] text-[10px] font-bold uppercase tracking-wider tabular-nums">
                                DISKON {discountPercent}%
                            </span>
                        )}
                    </div>

                    {item.image_path ? (
                        <img
                            src={item.image_path}
                            alt={item.name}
                            loading="lazy"
                            className="w-full h-full object-contain p-3 transition-transform duration-300 group-hover:scale-105"
                        />
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-brand-white text-brand-black/35 gap-1">
                            <Camera className="w-8 h-8" />
                        </div>
                    )}
                </div>

                <p className="text-[11px] font-medium text-brand-black/65 truncate uppercase tracking-wide">
                    {item.category?.name || 'Alat'}
                </p>

                <h3 className="mt-0.5 text-[13px] font-semibold text-brand-black leading-snug line-clamp-2 min-h-[2.3rem] group-hover:text-brand-orange transition-colors">
                    {item.name}
                </h3>
            </Link>

            <div className="mt-3 pt-2.5 border-t border-brand-pastel/70">
                <div className="flex items-baseline gap-1.5 mb-2.5 flex-wrap">
                    <span className="text-[15px] font-bold text-brand-orange tabular-nums tracking-tight">
                        {formatRupiah(effectivePrice)}
                    </span>
                    <span className="text-[11px] text-brand-black/65">/ hari</span>
                    {hasDiscount && (
                        <span className="text-[11px] text-brand-black/45 line-through tabular-nums">
                            {formatRupiah(item.daily_price)}
                        </span>
                    )}
                </div>

                <button
                    type="button"
                    disabled={!item.is_available}
                    onClick={handleAdd}
                    className={`w-full inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                        !item.is_available
                            ? 'bg-brand-pastel/60 text-brand-black/50 cursor-not-allowed'
                            : added
                            ? 'bg-[#059669] text-white'
                            : 'bg-[#111827] hover:bg-brand-orange text-white'
                    }`}
                >
                    {!item.is_available ? (
                        'Habis'
                    ) : added ? (
                        <>
                            <Check className="w-3.5 h-3.5" /> Ditambahkan
                        </>
                    ) : (
                        <>
                            <Plus className="w-3.5 h-3.5" /> Keranjang
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}
