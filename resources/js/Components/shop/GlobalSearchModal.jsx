import { Link, router } from '@inertiajs/react';
import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import GlassButton from '@/Components/ui/GlassButton';

const TRENDING_TAGS = [
    { label: 'Prestige Couture', href: '/shop?tier=prestige' },
    { label: 'Sunglasses', href: '/shop?category=glasses' },
    { label: 'Structured Tote', href: '/shop?category=bags' },
    { label: 'Ankle Boots', href: '/shop?category=shoes' },
    { label: 'Negotiable Pieces', href: '/shop?bargain=1' },
    { label: 'Custom Monogram', href: '/shop?customizable=1' },
];

export default function GlobalSearchModal({ open, onClose }) {
    const [query, setQuery] = useState('');
    const inputRef = useRef(null);

    useEffect(() => {
        if (open) {
            setTimeout(() => inputRef.current?.focus(), 40);
        }
    }, [open]);

    useEffect(() => {
        const onKey = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                if (!open) {
                    window.dispatchEvent(new CustomEvent('ltj:open-search'));
                } else {
                    onClose();
                }
            }
            if (e.key === 'Escape' && open) {
                onClose();
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    if (!open || typeof document === 'undefined') {
        return null;
    }

    const submitSearch = (e) => {
        e.preventDefault();
        const trimmed = query.trim();
        onClose();
        router.visit(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop');
    };

    return createPortal(
        <div
            className="fixed inset-0 z-[105] bg-ink/50 flex items-start justify-center pt-20 px-4"
            onClick={(e) => {
                if (e.target === e.currentTarget) {
                    onClose();
                }
            }}
            role="dialog"
            aria-modal="true"
            aria-label="Search Catalog"
        >
            <div className="w-full max-w-xl bg-white rounded-3xl p-5 sm:p-6 ltj-modal-enter ltj-ink">
                <div className="flex items-center justify-between mb-4">
                    <span className="font-serif text-xl">
                        Search the shop
                    </span>
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-11 h-11 rounded-full hover:bg-fog flex items-center justify-center ltj-muted hover:ltj-ink cursor-pointer"
                        aria-label="Close search"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <form onSubmit={submitSearch} className="flex items-center gap-2.5">
                    <div className="relative flex-1">
                        <Search className="w-4 h-4 ltj-gold-ink absolute left-4 top-1/2 -translate-y-1/2" />
                        <input
                            ref={inputRef}
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            autoComplete="off"
                            placeholder="Search garments, SKU, eyewear, handbags..."
                            className="w-full ltj-input-glass pl-11 pr-4 h-12 text-base"
                        />
                    </div>
                    <GlassButton type="submit" variant="primary" size="md">
                        Search
                    </GlassButton>
                </form>

                <div className="mt-5 pt-4 border-t ltj-divider">
                    <div className="text-sm text-muted mb-2.5">
                        Popular searches
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {TRENDING_TAGS.map((tag) => (
                            <Link
                                key={tag.label}
                                href={tag.href}
                                onClick={onClose}
                                className="ltj-chip text-base"
                            >
                                {tag.label}
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
}
