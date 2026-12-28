import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function GlassModal({
    open,
    onClose,
    badge,
    badgeIcon: BadgeIcon,
    badgeTone = 'gold',
    title,
    subtitle,
    maxWidth = 'max-w-lg',
    children,
}) {
    useEffect(() => {
        if (!open) {
            return undefined;
        }
        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                onClose?.();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open, onClose]);

    if (!open) {
        return null;
    }

    const badgeColor = badgeTone === 'emerald' ? 'text-emerald-300' : 'text-[#C8A96E]';

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
                if (e.target === e.currentTarget) {
                    onClose?.();
                }
            }}
        >
            <div className={`w-full ${maxWidth} ltj-glass-elevated rounded-2xl p-6 sm:p-7 relative max-h-[90vh] overflow-y-auto`}>
                <div className="pointer-events-none absolute inset-0 ltj-card-sheen" aria-hidden="true" />
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-4 right-4 z-20 p-1.5 rounded-lg text-white/45 hover:text-white hover:bg-white/10 transition cursor-pointer"
                    aria-label="Close modal"
                >
                    <X className="w-4 h-4" />
                </button>

                <div className="relative z-10">
                    {badge && (
                        <div className={`inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] ${badgeColor} mb-2`}>
                            {BadgeIcon && <BadgeIcon className="w-3.5 h-3.5" />}
                            {badge}
                        </div>
                    )}
                    {title && <h3 className="font-serif text-2xl text-[#F6F2EB] pr-8">{title}</h3>}
                    {subtitle && <p className="text-xs text-white/55 mt-1">{subtitle}</p>}

                    {children}
                </div>
            </div>
        </div>
    );
}
