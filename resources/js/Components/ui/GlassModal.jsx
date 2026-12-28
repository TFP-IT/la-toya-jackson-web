import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

export default function GlassModal({
    open,
    onClose,
    badge,
    badgeIcon: BadgeIcon,
    badgeTone = 'bronze',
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

    if (!open || typeof document === 'undefined') {
        return null;
    }

    const badgeColor = badgeTone === 'emerald' ? 'text-[#1E4D3B]' : 'text-[#8C6A3D]';

    return createPortal(
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#161618]/45 backdrop-blur-md p-4 sm:p-6 ltj-scrim-enter"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
                if (e.target === e.currentTarget) {
                    onClose?.();
                }
            }}
        >
            <div
                className={`w-full ${maxWidth} ltj-glass-elevated rounded-2xl p-6 sm:p-7 relative max-h-[90vh] overflow-y-auto text-[#161618] ltj-modal-enter`}
            >
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-4 right-4 z-20 p-1.5 rounded-lg text-[#5E5B55] hover:text-[#161618] hover:bg-black/5 active:scale-95 transition cursor-pointer"
                    aria-label="Close modal"
                >
                    <X className="w-4 h-4" />
                </button>

                <div className="relative z-10">
                    {badge && (
                        <div
                            className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] ${badgeColor} mb-2`}
                        >
                            {BadgeIcon && <BadgeIcon className="w-3.5 h-3.5" />}
                            {badge}
                        </div>
                    )}
                    {title && <h3 className="font-serif text-2xl text-[#161618] pr-8">{title}</h3>}
                    {subtitle && <p className="text-xs text-[#5E5B55] mt-1">{subtitle}</p>}

                    {children}
                </div>
            </div>
        </div>,
        document.body
    );
}
