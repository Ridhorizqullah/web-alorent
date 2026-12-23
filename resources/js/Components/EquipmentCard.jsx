import { Link } from '@inertiajs/react';
import { Camera, Check, Plus } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { formatRupiah } from '../lib/format';

export default function EquipmentCard({ item }) {
    const { addItem } = useCart();
    const [added, setAdded] = useState(false);

    const handleAdd = () => {
        if (!item.is_available) return;
        addItem(item, 1);
        setAdded(true);
        setTimeout(() => setAdded(false), 1200);
    };

    return (
        <div className="bg-white border border-[#E1DAD0] rounded-lg p-3.5 flex flex-col justify-between transition-colors hover:border-[#3A4950]/45">
            <div>
                <Link
                    href={`/items/${item.slug}`}
                    className="relative block aspect-[4/3] bg-white border border-[#E1DAD0]/70 rounded overflow-hidden mb-3"
                >
                    <span
                        className={`absolute top-2 left-2 z-10 inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-semibold ${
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
                        {item.is_available ? 'Tersedia' : 'Disewa'}
                    </span>

                    {item.image_path ? (
                        <img
                            src={item.image_path}
                            alt={item.name}
                            loading="lazy"
                            className="w-full h-full object-contain p-3"
                        />
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-[#FAFAF9] text-[#3A4950]/35 gap-1">
                            <Camera className="w-8 h-8" />
                            <span className="text-[11px] font-medium tabular-nums">{item.item_code || 'ALORENT'}</span>
                        </div>
                    )}
                </Link>

                <p className="text-[11px] font-medium text-[#3A4950]/65 tabular-nums truncate">
                    {item.category?.name || 'Alat'} {item.item_code ? `· ${item.item_code}` : ''}
                </p>

                <Link
                    href={`/items/${item.slug}`}
                    className="mt-0.5 block text-[13px] font-semibold text-[#3A4950] leading-snug line-clamp-2 min-h-[2.3rem] hover:text-[#CA4C12]"
                >
                    {item.name}
                </Link>
            </div>

            <div className="mt-3 pt-2.5 border-t border-[#E1DAD0]/70">
                <div className="flex items-baseline gap-1 mb-2.5">
                    <span className="text-[15px] font-bold text-[#CA4C12] tabular-nums tracking-tight">
                        {formatRupiah(item.daily_price)}
                    </span>
                    <span className="text-[11px] text-[#3A4950]/65">/ hari</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                    <Link
                        href={`/items/${item.slug}`}
                        className="inline-flex items-center justify-center h-8 px-2.5 rounded border border-[#E1DAD0] bg-white hover:bg-[#FAFAF9] text-[12px] font-semibold text-[#3A4950] transition-colors"
                    >
                        Detail
                    </Link>
                    <button
                        type="button"
                        disabled={!item.is_available}
                        onClick={handleAdd}
                        className={`inline-flex items-center justify-center gap-1 h-8 px-2.5 rounded text-[12px] font-semibold transition-colors cursor-pointer ${
                            !item.is_available
                                ? 'bg-[#E1DAD0]/60 text-[#3A4950]/50 cursor-not-allowed'
                                : added
                                ? 'bg-[#059669] text-white'
                                : 'bg-[#CA4C12] hover:bg-[#B03F0D] text-[#FAFAF9]'
                        }`}
                    >
                        {!item.is_available ? (
                            'Habis'
                        ) : added ? (
                            <>
                                <Check className="w-3.5 h-3.5" /> Ditambah
                            </>
                        ) : (
                            <>
                                <Plus className="w-3.5 h-3.5" /> Keranjang
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
