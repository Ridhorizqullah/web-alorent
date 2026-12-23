export default function StockBadge({ available = true, label, variant = 'light', className = '' }) {
    const text = label || (available ? 'Tersedia' : 'Disewa');
    const style =
        variant === 'dark'
            ? available
                ? 'bg-[#059669]/20 text-[#34D399]'
                : 'bg-[#DC2626]/20 text-[#FCA5A5]'
            : available
            ? 'bg-[#ECFDF5] text-[#059669]'
            : 'bg-[#FEF2F2] text-[#DC2626]';
    const dot = variant === 'dark' ? (available ? 'bg-[#34D399]' : 'bg-[#FCA5A5]') : available ? 'bg-[#059669]' : 'bg-[#DC2626]';

    return (
        <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[6px] text-[11px] font-semibold tabular-nums ${style} ${className}`}
        >
            <span className={`w-1.5 h-1.5 rounded-full ${dot}`} aria-hidden="true" />
            {text}
        </span>
    );
}
