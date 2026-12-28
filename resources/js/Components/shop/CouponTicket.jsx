import { CheckCircle2 } from 'lucide-react';

export default function CouponTicket({ coupon, isApplied = false, compact = false, onClick }) {
    if (!coupon) {
        return null;
    }

    return (
        <button
            type="button"
            onClick={onClick}
            className={`group rounded-sm border text-left transition cursor-pointer flex items-stretch overflow-hidden w-full ${
                isApplied
                    ? 'border-[#383115] bg-[#F6EFE0]'
                    : 'border-[#383115]/16 bg-white/80 hover:border-[#383115]/45'
            }`}
        >
            <div
                className={`${compact ? 'w-20 px-2 py-2.5' : 'w-24 px-2.5 py-3'} shrink-0 flex flex-col items-center justify-center text-center border-r border-dashed transition-colors ${
                    isApplied
                        ? 'bg-[#383115] text-[#F6E3A6] border-[#383115]/40'
                        : 'bg-[#F1ECE2] text-[#2C2611] border-[#383115]/20 group-hover:bg-[#383115] group-hover:text-[#F6E3A6]'
                }`}
            >
                <span className={`font-serif font-semibold leading-tight ${compact ? 'text-xs' : 'text-sm'}`}>
                    {coupon.badge_text || coupon.code}
                </span>
            </div>

            <div className={`flex-1 min-w-0 ${compact ? 'px-3 py-2' : 'px-3.5 py-3'} flex items-center justify-between gap-2`}>
                <div className="min-w-0">
                    <div className="font-mono text-[10px] font-semibold tracking-wider text-[#383115] uppercase truncate">
                        {coupon.code}
                    </div>
                    <div className={`text-[11px] ltj-muted mt-0.5 leading-snug ${compact ? 'truncate' : 'line-clamp-2'}`}>
                        {coupon.subtitle || coupon.title}
                    </div>
                </div>

                {!compact && (
                    isApplied ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    ) : (
                        <span className="text-[10px] uppercase tracking-[0.14em] font-semibold ltj-gold-ink shrink-0">
                            Apply
                        </span>
                    )
                )}
            </div>
        </button>
    );
}
