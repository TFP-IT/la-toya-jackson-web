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

    const palette =
        mode === 'look://silver-night'
            ? {
                  bg: 'from-[#2F3A42] via-[#3A3520] to-[#383115]',
                  glow: 'rgba(125, 211, 252, 0.28)',
                  stroke: '#E2E8F0',
                  accent: '#38BDF8',
              }
            : mode === 'look://crystal-veil'
              ? {
                    bg: 'from-[#2A0E14] via-[#12080B] to-[#070709]',
                    glow: 'rgba(244, 63, 94, 0.28)',
                    stroke: '#F5EFE6',
                    accent: '#E7C888',
                }
              : {
                    bg: 'from-[#1C1610] via-[#0E0C09] to-[#070709]',
                    glow: 'rgba(231, 200, 136, 0.3)',
                    stroke: '#F5EFE6',
                    accent: '#E7C888',
                };

    return (
        <div className={`relative w-full h-full bg-gradient-to-b ${palette.bg} flex items-center justify-center overflow-hidden`}>
            <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                    background: `radial-gradient(circle at 50% 25%, ${palette.glow}, transparent 65%)`,
                }}
            />

            <svg viewBox="0 0 240 360" className="relative z-10 w-64 h-96 opacity-90" fill="none" aria-hidden="true">
                <circle cx="120" cy="64" r="18" stroke={palette.stroke} strokeWidth="1.5" />
                {mode === 'look://crystal-veil' && (
                    <path
                        d="M95 52 Q120 32 145 52 L154 96 Q120 108 86 96 Z"
                        fill="rgba(231,200,136,0.12)"
                        stroke={palette.accent}
                        strokeWidth="1.2"
                        strokeDasharray="3 4"
                    />
                )}
                <path
                    d="M92 94 L120 112 L148 94 L176 116 L186 218 L160 220 L152 146 L168 320 L72 320 L88 146 L80 220 L54 218 L64 116 Z"
                    fill="rgba(255,255,255,0.03)"
                    stroke={palette.stroke}
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                />
                {mode === 'look://open-back' && (
                    <path d="M100 128 L140 128 L134 166 L106 166 Z" stroke={palette.accent} strokeWidth="1.5" fill="rgba(7,7,9,0.75)" />
                )}
                <line x1="120" y1="112" x2="120" y2="320" stroke={palette.accent} strokeWidth="1" strokeDasharray="4 4" />
            </svg>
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
            className="fixed inset-0 z-[110] bg-[#2A240E]/60 backdrop-blur-md flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Runway Lookbook Story"
        >
            <div className="relative w-full max-w-md h-[82vh] max-h-[760px] rounded-3xl overflow-hidden border border-[#E7C888]/48 bg-[#383115] shadow-[0_24px_64px_rgba(36,31,12,0.48),0_0_32px_rgba(213,170,82,0.16)] flex flex-col justify-between">
                <div className="absolute inset-0">
                    <RunwayArtStage look={look} />
                </div>

                {/* Top Story Controls */}
                <div className="relative z-20 p-5 bg-gradient-to-b from-[#2A240E]/78 via-[#383115]/34 to-transparent space-y-3">
                    <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${looks.length}, minmax(0, 1fr))` }}>
                        {looks.map((item, idx) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setCurrentIdx(idx)}
                                className="h-1 rounded-full overflow-hidden bg-white/20 cursor-pointer"
                                aria-label={`Jump to look ${idx + 1}`}
                            >
                                <div
                                    className={`h-full transition-all duration-300 ${
                                        idx < currentIdx
                                            ? 'w-full bg-[#E7C888]'
                                            : idx === currentIdx
                                              ? 'w-full bg-gradient-to-r from-[#E7C888] to-[#F4DCA7]'
                                              : 'w-0'
                                    }`}
                                />
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#E7C888]">
                                On The Runway
                            </span>
                            <span className="text-[10px] font-mono text-[#B4ADA2]">
                                {currentIdx + 1}/{looks.length}
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setPaused((p) => !p)}
                                className="w-8 h-8 rounded-full ltj-glass-panel flex items-center justify-center text-[#F5EFE6] cursor-pointer"
                                aria-label={paused ? 'Play lookbook' : 'Pause lookbook'}
                            >
                                {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                            </button>
                            <button
                                type="button"
                                onClick={onClose}
                                className="w-8 h-8 rounded-full ltj-glass-panel flex items-center justify-center text-[#F5EFE6] cursor-pointer"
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
                        className="w-9 h-9 rounded-full bg-[#4F451D]/70 border border-[#E7C888]/35 flex items-center justify-center text-[#FAF5E4] hover:border-[#E7C888]/70 transition cursor-pointer"
                        aria-label="Previous look"
                    >
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => setCurrentIdx((prev) => (prev + 1) % looks.length)}
                        className="w-9 h-9 rounded-full bg-[#4F451D]/70 border border-[#E7C888]/35 flex items-center justify-center text-[#FAF5E4] hover:border-[#E7C888]/70 transition cursor-pointer"
                        aria-label="Next look"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>

                {/* Bottom Caption, Wishlist, Share & Shop CTA */}
                <div className="relative z-20 p-5 bg-gradient-to-t from-[#2A240E]/86 via-[#383115]/60 to-transparent space-y-4">
                    <div className="flex items-end justify-between gap-4">
                        <div>
                            <h3 className="font-serif text-2xl text-[#F5EFE6]">{look.title}</h3>
                            <p className="text-xs text-[#B4ADA2] mt-1 leading-relaxed">{look.subtitle}</p>
                        </div>
                        <div className="flex flex-col gap-2 shrink-0">
                            {look.product_id && (
                                <button
                                    type="button"
                                    onClick={toggleWishlist}
                                    className={`w-10 h-10 rounded-full border flex items-center justify-center transition cursor-pointer ${
                                        isWishlisted
                                            ? 'bg-rose-500/25 border-rose-400 text-rose-300'
                                            : 'ltj-glass-panel border-white/20 text-[#F5EFE6] hover:text-rose-300'
                                    }`}
                                    aria-label="Toggle wishlist"
                                >
                                    <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={shareLook}
                                className="w-10 h-10 rounded-full ltj-glass-panel border border-white/20 flex items-center justify-center text-[#F5EFE6] hover:text-[#E7C888] transition cursor-pointer"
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
                            <span className="font-mono text-[10px] text-emerald-300 uppercase tracking-wider">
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
