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

    const badgeColor = badgeTone === 'emerald' ? 'text-emerald-600' : 'ltj-gold-ink';

    return createPortal(
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2E241E]/38 backdrop-blur-[6px] p-4 sm:p-6 ltj-scrim-enter"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
                if (e.target === e.currentTarget) {
                    onClose?.();
                }
            }}
        >
            <div
                className={`w-full ${maxWidth} ltj-glass-elevated rounded-2xl p-6 sm:p-7 relative max-h-[90vh] overflow-y-auto ltj-ink ltj-modal-enter`}
            >
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-4 right-4 z-20 p-1.5 rounded-lg ltj-muted hover:ltj-ink hover:bg-black/5 active:scale-95 transition cursor-pointer"
                    aria-label="Close modal"
                >
                    <X className="w-4 h-4" />
                </button>

                <div className="relative z-10">
                    {badge && (
                        <div
                            className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] font-semibold ${badgeColor} mb-2`}
                        >
                            {BadgeIcon && <BadgeIcon className="w-3.5 h-3.5" />}
                            {badge}
                        </div>
                    )}
                    {title && <h3 className="font-serif text-2xl ltj-ink pr-8">{title}</h3>}
                    {subtitle && <p className="text-xs ltj-muted mt-1">{subtitle}</p>}

                    {children}
                </div>
            </div>
        </div>,
        document.body
    );
}
