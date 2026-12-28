import { Head, Link, router, usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsapSetup';
import AppLayout from '@/Layouts/AppLayout';
import ExperienceRibbon from '@/Components/shop/ExperienceRibbon';
import OfferDeckSlider from '@/Components/shop/OfferDeckSlider';
import RunwayStoryModal from '@/Components/shop/RunwayStoryModal';
import AnimatedCounter from '@/Components/ui/AnimatedCounter';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import HeroPrism3D from '@/Components/ui/HeroPrism3D';
import MotionReveal from '@/Components/ui/MotionReveal';
import ProductVisualStage from '@/Components/ui/ProductVisualStage';
import { ArrowUpRight, Film, Heart, HeartHandshake, Palette, Play, ShieldCheck, Star } from 'lucide-react';

export default function Home({
    every45Drop,
    featuredFast = [],
    featuredPrestige = [],
    recommendedProducts = [],
    offerDeck = [],
    runwayLooks = [],
    metrics = {},
}) {
    const { auth, wishlistProductIds = [] } = usePage().props;
    const impactCount = metrics.humanityImpacts || 0;
    const heroScopeRef = useRef(null);
    const [activeRunwayIdx, setActiveRunwayIdx] = useState(null);

    useGSAP(
        () => {
            if (!heroScopeRef.current || prefersReducedMotion()) {
                return;
            }
            gsap.from('.ltj-hero-stagger', {
                autoAlpha: 0,
                y: 22,
                duration: 0.72,
                stagger: 0.09,
                ease: 'power3.out',
                clearProps: 'transform,opacity,visibility',
            });
        },
        { scope: heroScopeRef }
    );

    const toggleWishlist = (e, productId) => {
        e.preventDefault();
        e.stopPropagation();
        if (!auth?.user) {
            router.visit('/login');
            return;
        }
        router.post(`/wishlist/${productId}/toggle`, {}, { preserveScroll: true });
    };

    return (
        <AppLayout>
            <Head title="Collection & Atelier" />

            {/* Editorial Split Hero */}
            <section ref={heroScopeRef} className="relative overflow-hidden border-b ltj-divider">
                <div className="max-w-[1440px] mx-auto px-6 py-12 md:py-16 lg:py-20">
                    <div className="grid lg:grid-cols-12 items-center gap-12 lg:gap-10">
                        <div className="lg:col-span-7 text-center lg:text-left">
                            <span className="ltj-hero-stagger inline-flex items-center gap-2 px-4 py-1.5 rounded-full ltj-btn-crimson font-mono text-[10px] uppercase tracking-[0.24em] mb-5">
                                La Toya Jackson · The Fashion Democracy
                            </span>

                            <h1 className="ltj-hero-stagger font-serif text-5xl sm:text-6xl md:text-7xl font-normal tracking-tight leading-[1.02] ltj-ink">
                                Co-Created Tailoring.{' '}
                                <span className="italic ltj-text-shimmer block sm:inline pr-1">
                                    Built to Endure.
                                </span>
                            </h1>

                            <p className="ltj-hero-stagger mt-6 text-sm md:text-base ltj-muted max-w-xl mx-auto lg:mx-0 leading-relaxed">
                                Ready-to-wear capsules released every 45 days, customizable atelier garments, NFC-verified couture editions, and direct order-matched giving.
                            </p>

                            <div className="ltj-hero-stagger mt-9 flex flex-wrap items-center justify-center lg:justify-start gap-4">
                                <GlassButton href="/shop" variant="primary" size="lg" rounded="xl">
                                    Explore Catalog{' '}
                                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                                </GlassButton>
                                <GlassButton href="/studio" variant="ivory" size="lg" rounded="xl">
                                    <Palette className="w-3.5 h-3.5 ltj-gold-ink" /> Open Atelier
                                </GlassButton>
                            </div>

                            {/* Live House Summary */}
                            <div className="ltj-hero-stagger mt-12 grid grid-cols-3 gap-3.5 max-w-lg mx-auto lg:mx-0">
                                <div className="ltj-glass-panel rounded-xl px-4 py-3.5 text-left transition-transform duration-300 hover:-translate-y-0.5 hover:border-[#C99838]/50">
                                    <div className="font-mono text-lg sm:text-xl font-bold ltj-ink">
                                        <AnimatedCounter value={metrics.communityDesigns || 0} />
                                    </div>
                                    <div className="text-[10px] uppercase tracking-[0.14em] ltj-muted mt-0.5">
                                        Community Designs
                                    </div>
                                </div>
                                <div className="ltj-glass-panel rounded-xl px-4 py-3.5 text-left transition-transform duration-300 hover:-translate-y-0.5 hover:border-[#C99838]/50">
                                    <div className="font-mono text-lg sm:text-xl font-bold text-[#C40A20]">
                                        <AnimatedCounter value={metrics.activeAuctions || 0} />
                                    </div>
                                    <div className="text-[10px] uppercase tracking-[0.14em] ltj-muted mt-0.5">
                                        Archive Lots
                                    </div>
                                </div>
                                <div className="ltj-glass-panel rounded-xl px-4 py-3.5 text-left transition-transform duration-300 hover:-translate-y-0.5 hover:border-emerald-500/45">
                                    <div className="font-mono text-lg sm:text-xl font-bold text-emerald-700">
                                        <AnimatedCounter value={impactCount} />
                                    </div>
                                    <div className="text-[10px] uppercase tracking-[0.14em] ltj-muted mt-0.5">
                                        Verified Impacts
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="ltj-hero-stagger lg:col-span-5">
                            <HeroPrism3D
                                every45Drop={every45Drop}
                                humanityCount={impactCount}
                            />
                        </div>
                    </div>
                </div>

                <div className="border-t ltj-band">
                    <div className="max-w-[1440px] mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs">
                        <div className="flex items-center gap-3">
                            <span className="font-mono text-[10px] uppercase tracking-[0.2em] ltj-gold-ink font-semibold">
                                Current Release
                            </span>
                            <span className="ltj-ink font-semibold">
                                {every45Drop?.name || 'Every 45 - Drop 01'}
                            </span>
                        </div>
                        <Link
                            href="/creators"
                            className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C40A20] hover:underline inline-flex items-center gap-1.5 transition group"
                        >
                            Vote on Upcoming Pieces{' '}
                            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Interactive 9-Pillar Experience Hub Ribbon */}
            <ExperienceRibbon />

            {/* Exclusive Offers Stack + On the Runway Fullscreen Stories */}
            {(offerDeck.length > 0 || runwayLooks.length > 0) && (
                <section className="max-w-[1440px] mx-auto px-6 pt-14 pb-4">
                    <div className="grid lg:grid-cols-12 gap-8 items-start">
                        <div className="lg:col-span-5">
                            <OfferDeckSlider offers={offerDeck} />
                        </div>

                        <div className="lg:col-span-7">
                            <div className="flex items-center justify-between mb-3">
                                <span className="font-mono text-[10px] uppercase tracking-[0.22em] ltj-gold-ink font-semibold flex items-center gap-1.5">
                                    <Film className="w-3.5 h-3.5" /> On The Runway
                                </span>
                                <span className="font-mono text-[10px] ltj-muted">
                                    Tap any look to watch fullscreen
                                </span>
                            </div>

                            <div className="grid sm:grid-cols-3 gap-4">
                                {runwayLooks.map((look, idx) => (
                                    <button
                                        key={look.id}
                                        type="button"
                                        onClick={() => setActiveRunwayIdx(idx)}
                                        className={`group relative h-64 rounded-3xl overflow-hidden border text-left p-5 flex flex-col justify-between cursor-pointer hover:-translate-y-1 transition-all duration-300 shadow-lg ${
                                            idx === 0
                                                ? 'bg-gradient-to-br from-[#231D2B] to-[#0E0C12] border-[#E7C888]/40'
                                                : idx === 1
                                                  ? 'bg-gradient-to-br from-[#101C2B] to-[#090B10] border-sky-300/35'
                                                  : 'bg-gradient-to-br from-[#9F0B1C] to-[#3B060D] border-white/25'
                                        }`}
                                    >
                                        <div className="relative z-10 flex items-center justify-between">
                                            <span className="font-mono text-[9px] uppercase tracking-[0.2em] px-2.5 py-0.5 rounded-full bg-[#383115]/78 border border-[#E7C888]/40 text-[#F6E3A6]">
                                                Look 0{idx + 1}
                                            </span>
                                            <span className="w-9 h-9 rounded-full ltj-btn-primary flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                                                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                                            </span>
                                        </div>

                                        <div className="relative z-10">
                                            <div className="font-serif text-xl text-white group-hover:text-[#F4DCA7] transition-colors">
                                                {look.title}
                                            </div>
                                            <p className="text-[11px] text-white/80 line-clamp-2 mt-1">
                                                {look.subtitle}
                                            </p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* Editorial House Structure (3 Pillars) */}
            <section className="max-w-[1440px] mx-auto px-6 pt-16 pb-4">
                <div className="grid md:grid-cols-3 gap-5">
                    {[
                        ['01', 'Co-Design Atelier', 'Customize sleeves, panels, hardware finishes, and fabric palettes while preserving signature house tailoring.'],
                        ['02', '45-Day Seasonal Cadence', 'Small-batch FAST ready-to-wear paired with numbered Prestige couture backed by digital NFC provenance.'],
                        ['03', 'Buy One, Give One', 'Every qualifying purchase allocates a locally procured essential garment through audited regional partners.'],
                    ].map(([num, title, desc], idx) => (
                        <MotionReveal key={title} delayMs={idx * 90}>
                            <GlassCard tilt interactive className="p-7 h-full">
                                <div className="font-mono text-[10px] tracking-[0.22em] text-[#C40A20] font-bold mb-2">{num}</div>
                                <h2 className="font-serif text-xl ltj-ink">{title}</h2>
                                <p className="text-xs ltj-muted mt-2 leading-relaxed">{desc}</p>
                            </GlassCard>
                        </MotionReveal>
                    ))}
                </div>
            </section>

            {/* Personalized Recommendations Strip */}
            {recommendedProducts.length > 0 && (
                <section id="recommended" className="max-w-[1440px] mx-auto px-6 pt-16 pb-4">
                    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                        <div>
                            <span className="font-mono text-[10px] uppercase tracking-[0.24em] ltj-gold-ink font-semibold">
                                Curated Matching Picks
                            </span>
                            <h2 className="mt-1 font-serif text-3xl ltj-ink">Recommended For You</h2>
                        </div>
                        <GlassButton href="/shop" variant="ivory" size="sm">
                            Open Look Ruler <ArrowUpRight className="w-3.5 h-3.5" />
                        </GlassButton>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {recommendedProducts.slice(0, 3).map((product, idx) => {
                            const isWished = wishlistProductIds.includes(product.id);
                            return (
                                <MotionReveal key={product.id} delayMs={idx * 65}>
                                    <Link href={`/products/${product.slug}`} className="group block">
                                        <GlassCard interactive className="p-4 flex items-center gap-4">
                                            <div className="w-24 h-24 shrink-0">
                                                <ProductVisualStage product={product} heightClass="h-24" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="font-mono text-[10px] ltj-gold-ink font-semibold">
                                                        ★ {Number(product.reviews_avg_rating || 5).toFixed(1)}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => toggleWishlist(e, product.id)}
                                                        className={`p-1 rounded-full transition cursor-pointer ${
                                                            isWished ? 'text-[#C40A20]' : 'ltj-muted hover:text-[#C40A20]'
                                                        }`}
                                                        aria-label="Toggle wishlist"
                                                    >
                                                        <Heart className={`w-3.5 h-3.5 ${isWished ? 'fill-current' : ''}`} />
                                                    </button>
                                                </div>
                                                <h3 className="font-serif text-lg ltj-ink truncate group-hover:text-[#C40A20] transition-colors mt-0.5">
                                                    {product.name}
                                                </h3>
                                                <div className="font-mono text-sm font-bold ltj-ink mt-1">
                                                    ${Number(product.base_price).toFixed(2)}
                                                </div>
                                            </div>
                                        </GlassCard>
                                    </Link>
                                </MotionReveal>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* LTJ FAST Collection */}
            <section className="max-w-[1440px] mx-auto px-6 py-20">
                <MotionReveal className="flex flex-wrap items-end justify-between gap-4 mb-10 border-b ltj-divider pb-6">
                    <div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.26em] ltj-gold-ink font-semibold">
                            90% Allocation · Ready-to-Wear
                        </span>
                        <h2 className="mt-2 font-serif text-3xl md:text-5xl ltj-ink">LTJ FAST Collection</h2>
                    </div>
                    <GlassButton href="/shop?tier=fast" variant="ivory" size="sm">
                        View All <ArrowUpRight className="w-3.5 h-3.5" />
                    </GlassButton>
                </MotionReveal>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {featuredFast.map((product, idx) => (
                        <MotionReveal key={product.id} delayMs={idx * 70} className="h-full">
                            <Link href={`/products/${product.slug}`} className="group block h-full">
                                <GlassCard tilt interactive className="p-5 h-full flex flex-col justify-between gap-5">
                                    <ProductVisualStage
                                        product={product}
                                        heightClass="h-44"
                                        badge={product.is_customizable ? 'Customizable' : 'FAST'}
                                    />

                                    <div className="flex-1 flex flex-col justify-between">
                                        <div>
                                            <div className="flex items-center gap-1.5 font-mono text-[10px] ltj-gold-ink font-semibold mb-1">
                                                <Star className="w-3 h-3 fill-current" />
                                                <span>{Number(product.reviews_avg_rating || 5).toFixed(1)}</span>
                                                <span className="ltj-muted">
                                                    ({product.reviews_count || 1})
                                                </span>
                                            </div>
                                            <h3 className="font-serif text-lg ltj-ink group-hover:text-[#C40A20] transition">
                                                {product.name}
                                            </h3>
                                            <p className="text-xs ltj-muted mt-1">
                                                {product.collection?.name || 'Every 45 Drop'}
                                            </p>
                                        </div>

                                        <div className="mt-5 flex items-center justify-between border-t ltj-divider pt-3.5">
                                            <span className="font-serif text-xl font-semibold ltj-ink">
                                                ${Number(product.base_price).toFixed(2)}
                                            </span>
                                            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] ltj-gold-ink group-hover:text-[#C40A20] inline-flex items-center gap-1 transition">
                                                {product.is_customizable ? 'Personalize' : 'Details'}{' '}
                                                <ArrowUpRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                            </span>
                                        </div>
                                    </div>
                                </GlassCard>
                            </Link>
                        </MotionReveal>
                    ))}
                </div>
            </section>

            {/* Velvet Champagne Couture Showcase Band */}
            <section className="ltj-band border-y">
                <div className="max-w-[1440px] mx-auto px-6 py-24">
                    <MotionReveal className="text-center max-w-2xl mx-auto mb-14">
                        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#C40A20] font-semibold">
                            10% Limited Allocation
                        </span>
                        <h2 className="mt-3 font-serif text-4xl md:text-5xl ltj-ink">LTJ Prestige Editions</h2>
                        <p className="mt-4 text-xs md:text-sm ltj-muted leading-relaxed">
                            Numbered Italian atelier tailoring paired with cryptographic RFID and NFC digital ownership certificates.
                        </p>
                    </MotionReveal>

                    <div className="grid md:grid-cols-2 gap-8">
                        {featuredPrestige.map((product, idx) => (
                            <MotionReveal key={product.id} delayMs={idx * 100}>
                                <GlassCard variant="prestige" tilt interactive className="p-7 md:p-9 h-full">
                                    <div className="flex flex-col justify-between h-full gap-6">
                                        <ProductVisualStage
                                            product={product}
                                            heightClass="h-48"
                                            badge="NFC Authenticated"
                                        />

                                        <div>
                                            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] ltj-gold-ink font-semibold mb-2">
                                                <ShieldCheck className="w-3.5 h-3.5 text-[#C40A20]" /> Numbered Edition
                                            </div>
                                            <h3 className="font-serif text-2xl md:text-3xl ltj-ink">{product.name}</h3>
                                            <p className="mt-2.5 text-xs md:text-sm ltj-muted leading-relaxed">
                                                {product.description}
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-between border-t ltj-divider pt-5">
                                            <span className="font-serif text-2xl font-semibold ltj-ink">
                                                ${Number(product.base_price).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </span>
                                            <GlassButton href={`/products/${product.slug}`} variant="primary" size="sm">
                                                Inspect Silhouette <ArrowUpRight className="w-3.5 h-3.5" />
                                            </GlassButton>
                                        </div>
                                    </div>
                                </GlassCard>
                            </MotionReveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* Buy One, Give One Ledger Highlight */}
            <section className="max-w-[1440px] mx-auto px-6 py-24">
                <MotionReveal>
                    <GlassCard variant="emerald" tilt className="p-10 md:p-14 text-center max-w-4xl mx-auto">
                        <div className="w-11 h-11 rounded-2xl ltj-badge-emerald flex items-center justify-center mx-auto mb-5">
                            <HeartHandshake className="w-5 h-5" />
                        </div>
                        <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-emerald-700 font-semibold">
                            Verified Order-Matched Giving
                        </div>
                        <h2 className="mt-3 font-serif text-4xl md:text-5xl ltj-ink">
                            {impactCount > 0 ? (
                                <>
                                    <AnimatedCounter value={impactCount} /> Garments Funded to Date
                                </>
                            ) : (
                                'One Garment Funded With Every Order'
                            )}
                        </h2>
                        <p className="mt-4 text-xs md:text-sm ltj-muted max-w-lg mx-auto leading-relaxed">
                            Every qualifying LTJ order generates a traceable contribution ID for locally procured essential clothing—audited strictly without beneficiary photographs.
                        </p>
                        <div className="mt-8">
                            <GlassButton href="/humanity-wall" variant="emerald" size="lg">
                                View Humanity Ledger <ArrowUpRight className="w-3.5 h-3.5" />
                            </GlassButton>
                        </div>
                    </GlassCard>
                </MotionReveal>
            </section>

            <RunwayStoryModal
                looks={runwayLooks}
                activeIndex={activeRunwayIdx}
                onClose={() => setActiveRunwayIdx(null)}
            />
        </AppLayout>
    );
}
