import { Link, router } from '@inertiajs/react';
import { ArrowRight, Search, Sparkles, X } from 'lucide-react';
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
            className="fixed inset-0 z-[105] bg-black/80 backdrop-blur-md flex items-start justify-center pt-20 px-4"
            onClick={(e) => {
                if (e.target === e.currentTarget) {
                    onClose();
                }
            }}
            role="dialog"
            aria-modal="true"
            aria-label="Search Catalog"
        >
            <div className="w-full max-w-xl ltj-glass-prestige rounded-3xl border border-[#E7C888]/35 p-6 shadow-[0_28px_80px_rgba(0,0,0,0.85)]">
                <div className="flex items-center justify-between mb-4">
                    <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#E7C888] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" /> Search Maison Catalog
                    </span>
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-8 h-8 rounded-full ltj-glass-well flex items-center justify-center text-[#B4ADA2] hover:text-[#F5EFE6] cursor-pointer"
                        aria-label="Close search"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <form onSubmit={submitSearch} className="flex items-center gap-2.5">
                    <div className="relative flex-1">
                        <Search className="w-4 h-4 text-[#E7C888] absolute left-4 top-1/2 -translate-y-1/2" />
                        <input
                            ref={inputRef}
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search garments, SKU, eyewear, handbags..."
                            className="w-full rounded-2xl ltj-input-glass pl-11 pr-4 py-3 text-sm"
                        />
                    </div>
                    <GlassButton type="submit" variant="primary" size="md">
                        Search <ArrowRight className="w-4 h-4" />
                    </GlassButton>
                </form>

                <div className="mt-5 pt-4 border-t border-white/10">
                    <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B4ADA2] mb-2.5">
                        Quick Shortcuts
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {TRENDING_TAGS.map((tag) => (
                            <Link
                                key={tag.label}
                                href={tag.href}
                                onClick={onClose}
                                className="px-3 py-1.5 rounded-full ltj-glass-panel border border-white/10 text-xs text-[#F5EFE6] hover:border-[#E7C888]/45 hover:text-[#E7C888] transition"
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
