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
                    ? 'border-ink bg-white'
                    : 'border-ink/16 bg-white/80 hover:border-ink/45'
            }`}
        >
            <div
                className={`${compact ? 'w-20 px-2 py-2.5' : 'w-24 px-2.5 py-3'} shrink-0 flex flex-col items-center justify-center text-center border-r border-dashed transition-colors ${
                    isApplied
                        ? 'bg-ink text-sky border-ink/40'
                        : 'bg-white text-ink border-ink/20 group-hover:bg-ink group-hover:text-sky'
                }`}
            >
                <span className={`font-serif font-semibold leading-tight ${compact ? 'text-xs' : 'text-sm'}`}>
                    {coupon.badge_text || coupon.code}
                </span>
            </div>

            <div className={`flex-1 min-w-0 ${compact ? 'px-3 py-2' : 'px-3.5 py-3'} flex items-center justify-between gap-2`}>
                <div className="min-w-0">
                    <div className="font-mono text-xs font-semibold text-ink truncate">
                        {coupon.code}
                    </div>
                    <div className={`text-xs ltj-muted mt-0.5 leading-snug ${compact ? 'truncate' : 'line-clamp-2'}`}>
                        {coupon.subtitle || coupon.title}
                    </div>
                </div>

                {!compact && (
                    isApplied ? (
                        <CheckCircle2 className="w-4 h-4 text-ink shrink-0" />
                    ) : (
                        <span className="text-base font-semibold text-cobalt shrink-0">
                            Apply
                        </span>
                    )
                )}
            </div>
        </button>
    );
}
