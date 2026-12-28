import { router } from '@inertiajs/react';
import { ArrowRight, RotateCcw, Sparkles, Tag } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsapSetup';
import GlassButton from '@/Components/ui/GlassButton';

const TONE_MAP = {
    rose: {
        card: 'border-[#9B0A1A] bg-gradient-to-br from-[#CA0C22] via-[#B4091D] to-[#8F0716] text-white',
        headline: 'text-white',
        sub: 'text-white/90',
        badge: 'text-white border-white/40 bg-white/15',
        borderTop: 'border-white/20',
        ambient: 'rose',
        btnVariant: 'ivory',
    },
    emerald: {
        card: 'border-[#DEC72E] bg-gradient-to-br from-[#F7E84C] via-[#F2DF46] to-[#E5CD2F] text-[#121214]',
        headline: 'text-[#121214]',
        sub: 'text-[#121214]/80',
        badge: 'text-[#121214] border-[#121214]/25 bg-black/10',
        borderTop: 'border-black/15',
        ambient: 'cream',
        btnVariant: 'bronze',
    },
    champagne: {
        card: 'border-[#E7C888]/50 bg-gradient-to-br from-[#171618] via-[#101012] to-[#0A0A0C] text-[#F5EFE6]',
        headline: 'text-[#F5DF4D]',
        sub: 'text-[#EAE3D8]',
        badge: 'text-[#F4DCA7] border-[#E7C888]/40 bg-white/10',
        borderTop: 'border-white/15',
        ambient: 'blush',
        btnVariant: 'primary',
    },
    pink: {
        card: 'border-[#EB9FAF] bg-gradient-to-br from-[#FAD3DC] via-[#F6BECA] to-[#EEA8B9] text-[#121214]',
        headline: 'text-[#121214]',
        sub: 'text-[#121214]/80',
        badge: 'text-[#9F1239] border-[#9F1239]/25 bg-white/60',
        borderTop: 'border-black/10',
        ambient: 'rose',
        btnVariant: 'ivory',
    },
};

export default function OfferDeckSlider({ offers = [] }) {
    const [index, setIndex] = useState(0);
    const topCardRef = useRef(null);
    const dragStartRef = useRef(null);

    const finished = index >= offers.length;
    const current = finished ? null : offers[index];
    const next = !finished && index + 1 < offers.length ? offers[index + 1] : null;

    const resolveToneKey = (offer) => {
        if (!offer) return 'champagne';
        if (offer.code === 'WELCOME10') return 'pink';
        return offer.tone || 'champagne';
    };

    const tone = TONE_MAP[resolveToneKey(current)] || TONE_MAP.champagne;

    useEffect(() => {
        if (typeof window === 'undefined' || !offers.length) {
            return;
        }
        window.dispatchEvent(new CustomEvent('ltj:ambient-tone', { detail: finished ? 'blush' : tone.ambient }));
    }, [index, finished, offers.length, tone.ambient]);

    if (!offers.length) {
        return null;
    }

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
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] ltj-gold-ink font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Exclusive Offers Deck
                </span>
                <span className="font-mono text-[10px] ltj-muted">
                    {finished ? 'Completed' : `${index + 1} / ${offers.length}`} · Swipe any way
                </span>
            </div>

            <div className="relative h-64">
                {finished ? (
                    <div className="h-full rounded-3xl bg-white border border-black/10 p-7 flex flex-col items-center justify-center text-center shadow-[0_20px_50px_rgba(42,24,16,0.14)]">
                        <p className="font-serif text-xl text-[#121214]">You have seen every offer</p>
                        <p className="text-xs text-[#5C554D] mt-1.5 mb-5">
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
                                className="absolute inset-x-3 top-3 bottom-0 rounded-3xl border border-black/10 bg-white/80 scale-[0.96] rotate-2 pointer-events-none shadow-md"
                            />
                        )}

                        <div
                            ref={topCardRef}
                            onPointerDown={handlePointerDown}
                            onPointerUp={handlePointerUp}
                            className={`relative h-full rounded-3xl border p-6 shadow-[0_22px_50px_rgba(42,24,16,0.22)] flex flex-col justify-between select-none cursor-grab active:cursor-grabbing ${tone.card}`}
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
                                    className={`font-mono text-[10px] uppercase tracking-[0.16em] px-2.5 py-1 rounded-full border transition cursor-pointer ${tone.badge}`}
                                >
                                    Next →
                                </button>
                            </div>

                            <div>
                                <div className={`font-serif text-4xl sm:text-5xl font-bold tracking-tight ${tone.headline}`}>
                                    {current.headline}
                                </div>
                                <div className={`text-sm font-semibold mt-1 ${tone.sub}`}>{current.title}</div>
                                <p className={`text-xs mt-1 leading-relaxed opacity-85`}>{current.subtitle}</p>
                            </div>

                            <div className={`flex items-center justify-between gap-3 pt-2 border-t ${tone.borderTop}`}>
                                <span className="font-mono text-[10px] opacity-80">
                                    Swipe any way for the next offer
                                </span>
                                <GlassButton
                                    type="button"
                                    variant={tone.btnVariant}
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
