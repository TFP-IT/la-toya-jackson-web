import { router } from '@inertiajs/react';
import { ArrowRight, RotateCcw, Sparkles, Tag } from 'lucide-react';
import { useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsapSetup';
import GlassButton from '@/Components/ui/GlassButton';

const TONE_MAP = {
    rose: {
        card: 'border-rose-400/35 bg-gradient-to-br from-[#231016]/95 via-[#130C10]/95 to-[#09090D]/95',
        badge: 'text-rose-200 border-rose-400/35 bg-rose-500/15',
        glow: 'rgba(244, 63, 94, 0.16)',
    },
    emerald: {
        card: 'border-emerald-400/35 bg-gradient-to-br from-[#0F241C]/95 via-[#0B1712]/95 to-[#09090D]/95',
        badge: 'text-emerald-200 border-emerald-400/35 bg-emerald-500/15',
        glow: 'rgba(16, 185, 129, 0.18)',
    },
    champagne: {
        card: 'border-[#E7C888]/40 bg-gradient-to-br from-[#1F1A11]/95 via-[#12110E]/95 to-[#09090D]/95',
        badge: 'text-[#F4DCA7] border-[#E7C888]/40 bg-[#E7C888]/15',
        glow: 'rgba(231, 200, 136, 0.2)',
    },
};

export default function OfferDeckSlider({ offers = [] }) {
    const [index, setIndex] = useState(0);
    const topCardRef = useRef(null);
    const dragStartRef = useRef(null);

    if (!offers.length) {
        return null;
    }

    const finished = index >= offers.length;
    const current = finished ? null : offers[index];
    const next = !finished && index + 1 < offers.length ? offers[index + 1] : null;
    const tone = TONE_MAP[current?.tone] || TONE_MAP.champagne;

    const advanceCard = (direction = 1) => {
        const el = topCardRef.current;
        if (!el || prefersReducedMotion()) {
            setIndex((prev) => prev + 1);
            return;
        }

        gsap.to(el, {
            x: direction * 220,
            rotation: direction * 8,
            opacity: 0,
            duration: 0.26,
            ease: 'power2.in',
            onComplete: () => {
                gsap.set(el, { x: 0, rotation: 0, opacity: 1 });
                setIndex((prev) => prev + 1);
            },
        });
    };

    const handlePointerDown = (e) => {
        dragStartRef.current = e.clientX;
    };

    const handlePointerUp = (e) => {
        if (dragStartRef.current === null) {
            return;
        }
        const delta = e.clientX - dragStartRef.current;
        dragStartRef.current = null;
        if (Math.abs(delta) > 48) {
            advanceCard(delta > 0 ? 1 : -1);
        }
    };

    const applyOffer = (offer) => {
        if (offer.coupon_id) {
            router.post('/cart/coupon', { coupon_id: offer.coupon_id }, { preserveScroll: true });
            return;
        }
        router.visit(offer.href || '/shop');
    };

    return (
        <div className="w-full max-w-md mx-auto lg:mx-0">
            <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#E7C888] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Exclusive Offers Deck
                </span>
                <span className="font-mono text-[10px] text-[#B4ADA2]">
                    {finished ? 'Completed' : `${index + 1} / ${offers.length}`} · Swipe or click
                </span>
            </div>

            <div className="relative h-64">
                {finished ? (
                    <div className="h-full rounded-3xl ltj-glass-panel border border-[#E7C888]/30 p-7 flex flex-col items-center justify-center text-center">
                        <p className="font-serif text-xl text-[#F5EFE6]">You have seen every offer</p>
                        <p className="text-xs text-[#B4ADA2] mt-1.5 mb-5">
                            Replay the stack anytime or apply codes directly inside your bag.
                        </p>
                        <GlassButton type="button" variant="primary" size="md" onClick={() => setIndex(0)}>
                            <RotateCcw className="w-3.5 h-3.5" /> Show them again
                        </GlassButton>
                    </div>
                ) : (
                    <>
                        {next && (
                            <div
                                aria-hidden="true"
                                className="absolute inset-x-3 top-3 bottom-0 rounded-3xl border border-white/10 bg-[#121216]/90 scale-[0.96] rotate-2 opacity-70 pointer-events-none"
                            />
                        )}

                        <div
                            ref={topCardRef}
                            onPointerDown={handlePointerDown}
                            onPointerUp={handlePointerUp}
                            className={`relative h-full rounded-3xl border p-6 shadow-[0_20px_50px_rgba(0,0,0,0.75)] flex flex-col justify-between select-none cursor-grab active:cursor-grabbing ${tone.card}`}
                            style={{
                                boxShadow: `0 22px 50px rgba(0,0,0,0.75), inset 0 1px 0 ${tone.glow}`,
                            }}
                        >
                            <div className="flex items-start justify-between gap-3">
                                <span
                                    className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] px-3 py-1 rounded-full border ${tone.badge}`}
                                >
                                    <Tag className="w-3 h-3" /> {current.code}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => advanceCard(1)}
                                    className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#B4ADA2] hover:text-[#F5EFE6] px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 transition cursor-pointer"
                                >
                                    Next →
                                </button>
                            </div>

                            <div>
                                <div className="font-serif text-4xl sm:text-5xl tracking-tight text-[#F5EFE6]">
                                    {current.headline}
                                </div>
                                <div className="text-sm font-medium text-[#E7C888] mt-1">{current.title}</div>
                                <p className="text-xs text-[#B4ADA2] mt-1 leading-relaxed">{current.subtitle}</p>
                            </div>

                            <div className="flex items-center justify-between gap-3 pt-2 border-t border-white/10">
                                <span className="font-mono text-[10px] text-[#B4ADA2]">
                                    Swipe card for next offer
                                </span>
                                <GlassButton
                                    type="button"
                                    variant="primary"
                                    size="sm"
                                    onClick={() => applyOffer(current)}
                                >
                                    {current.coupon_id ? 'Claim Offer' : 'Explore'} <ArrowRight className="w-3.5 h-3.5" />
                                </GlassButton>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
