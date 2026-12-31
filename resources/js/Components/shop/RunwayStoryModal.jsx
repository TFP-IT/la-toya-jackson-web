import { Link, router, usePage } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, Heart, Pause, Play, Share2, ShoppingBag, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import GlassButton from '@/Components/ui/GlassButton';

function RunwayArtStage({ look }) {
    const mode = look?.media_url || '';

    if (mode && !mode.startsWith('look://')) {
        if (look.media_type === 'video') {
            return (
                <video
                    src={mode}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                />
            );
        }

        return <img src={mode} alt={look.title} className="w-full h-full object-cover" />;
    }

    return (
        <div className="relative w-full h-full bg-ink overflow-hidden">
            <img
                src={
                    mode === 'look://open-back'
                        ? '/storage/runway/open-back.jpg'
                        : mode === 'look://silver-night'
                          ? '/storage/runway/silver-night.jpg'
                          : '/storage/runway/crystal-veil.jpg'
                }
                alt="Runway look"
                className="absolute inset-0 w-full h-full object-cover object-center"
            />
        </div>
    );
}

export default function RunwayStoryModal({ looks = [], activeIndex = null, onClose }) {
    const { auth, wishlistProductIds = [] } = usePage().props;
    const [currentIdx, setCurrentIdx] = useState(0);
    const [paused, setPaused] = useState(false);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (activeIndex !== null && looks[activeIndex]) {
            setCurrentIdx(activeIndex);
            setPaused(false);
        }
    }, [activeIndex, looks]);

    useEffect(() => {
        if (activeIndex === null || paused || looks.length <= 1) {
            return undefined;
        }
        const timer = setTimeout(() => {
            setCurrentIdx((prev) => (prev + 1 >= looks.length ? 0 : prev + 1));
        }, 6500);
        return () => clearTimeout(timer);
    }, [activeIndex, currentIdx, paused, looks.length]);

    if (activeIndex === null || !looks.length || typeof document === 'undefined') {
        return null;
    }

    const look = looks[currentIdx] || looks[0];
    const isWishlisted = look?.product_id ? wishlistProductIds.includes(look.product_id) : false;

    const toggleWishlist = () => {
        if (!look?.product_id) {
            return;
        }
        if (!auth?.user) {
            onClose();
            router.visit('/login');
            return;
        }
        router.post(`/wishlist/${look.product_id}/toggle`, {}, { preserveScroll: true });
    };

    const shareLook = async () => {
        const shareUrl = look?.product?.slug
            ? `${window.location.origin}/products/${look.product.slug}`
            : `${window.location.origin}/shop`;

        if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        }
    };

    return createPortal(
        <div
            className="fixed inset-0 z-[110] bg-ink flex items-center justify-center sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Runway Lookbook Story"
        >
            <div className="relative w-full h-full sm:h-[92svh] sm:w-auto sm:aspect-[4/5] overflow-hidden bg-ink flex flex-col justify-between">
                <div className="absolute inset-0">
                    <RunwayArtStage look={look} />
                </div>

                {/* Top Story Controls */}
                <div className="relative z-20 p-5 space-y-3">
                    <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${looks.length}, minmax(0, 1fr))` }}>
                        {looks.map((item, idx) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setCurrentIdx(idx)}
                                className="h-1 overflow-hidden bg-ink/30 cursor-pointer"
                                aria-label={`Jump to look ${idx + 1}`}
                            >
                                <div
                                    className={`h-full transition-all duration-300 ${
                                        idx < currentIdx
                                            ? 'w-full bg-cobalt'
                                            : idx === currentIdx
                                              ? 'w-full bg-cobalt'
                                              : 'w-0'
                                    }`}
                                />
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="bg-ink text-white text-sm px-3 py-1.5">
                                On the runway
                            </span>
                            <span className="bg-ink text-white text-sm px-3 py-1.5">
                                {currentIdx + 1}/{looks.length}
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setPaused((p) => !p)}
                                className="w-11 h-11 bg-ink flex items-center justify-center text-white cursor-pointer"
                                aria-label={paused ? 'Play lookbook' : 'Pause lookbook'}
                            >
                                {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                            </button>
                            <button
                                type="button"
                                onClick={onClose}
                                className="w-11 h-11 bg-ink flex items-center justify-center text-white cursor-pointer"
                                aria-label="Close runway viewer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mid Left/Right Story Tap Areas */}
                <div className="relative z-10 flex-1 flex items-center justify-between px-3">
                    <button
                        type="button"
                        onClick={() => setCurrentIdx((prev) => (prev - 1 + looks.length) % looks.length)}
                        className="w-11 h-11 bg-ink flex items-center justify-center text-white transition cursor-pointer"
                        aria-label="Previous look"
                    >
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => setCurrentIdx((prev) => (prev + 1) % looks.length)}
                        className="w-11 h-11 bg-ink flex items-center justify-center text-white transition cursor-pointer"
                        aria-label="Next look"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>

                {/* Bottom Caption, Wishlist, Share & Shop CTA */}
                <div className="relative z-20 p-5 bg-ink space-y-4">
                    <div className="flex items-end justify-between gap-4">
                        <div>
                            <h3 className="font-serif text-2xl text-white">{look.title}</h3>
                            <p className="text-xs text-white/75 mt-1 leading-relaxed">{look.subtitle}</p>
                        </div>
                        <div className="flex flex-col gap-2 shrink-0">
                            {look.product_id && (
                                <button
                                    type="button"
                                    onClick={toggleWishlist}
                                    className={`w-11 h-11 flex items-center justify-center transition cursor-pointer ${
                                        isWishlisted
                                            ? 'text-sky'
                                            : 'text-white hover:text-sky'
                                    }`}
                                    aria-label="Toggle wishlist"
                                >
                                    <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={shareLook}
                                className="w-11 h-11 bg-ink flex items-center justify-center text-white hover:text-sky transition cursor-pointer"
                                aria-label="Copy look link"
                            >
                                <Share2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                        <GlassButton
                            href={look.product?.slug ? `/products/${look.product.slug}` : '/shop'}
                            variant="primary"
                            size="md"
                            onClick={onClose}
                            className="flex-1"
                        >
                            <ShoppingBag className="w-4 h-4" /> Shop the Collection
                        </GlassButton>
                        {copied && (
                            <span className="font-mono text-xs text-white">
                                Link Copied
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
}
