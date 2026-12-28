import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { useRef, useState } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsapSetup';
import AppLayout from '@/Layouts/AppLayout';
import EditorialHeroStage from '@/Components/home/EditorialHeroStage';
import EditorialProductCard from '@/Components/home/EditorialProductCard';
import {
    CategoryVisualRail,
    CreatorVotingBand,
    DropAlertBand,
    ExchangePreviewBand,
    LiveAuctionsBand,
} from '@/Components/home/HomeEcosystemBands';
import OfferDeckSlider from '@/Components/shop/OfferDeckSlider';
import RunwayStoryModal from '@/Components/shop/RunwayStoryModal';
import AnimatedCounter from '@/Components/ui/AnimatedCounter';
import MotionReveal from '@/Components/ui/MotionReveal';

export default function Home({
    every45Drop,
    heroSlides = [],
    categories = [],
    featuredFast = [],
    featuredPrestige = [],
    offerDeck = [],
    runwayLooks = [],
    topDesigns = [],
    liveAuctions = [],
    featuredExchanges = [],
    metrics = {},
}) {
    const { auth, currency, wishlistProductIds = [] } = usePage().props;
    const rate = currency?.rate || 1;
    const symbol = currency?.symbol || '$';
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
                y: 18,
                duration: 0.68,
                stagger: 0.08,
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

    const resolveRunwayPoster = (look) => {
        if (look?.media_url && !look.media_url.startsWith('look://')) {
            return look.media_url;
        }
        return null;
    };

    return (
        <AppLayout>
            <Head title="Collection & Atelier" />

            {/* 1. Editorial Split Hero — Restrained Luxury Typography + Real Photography */}
            <section ref={heroScopeRef} className="border-b border-[#383115]/15">
                <div className="max-w-[1440px] mx-auto px-6 py-12 md:py-16 lg:py-20">
                    <div className="grid lg:grid-cols-12 items-center gap-12 lg:gap-14">
                        <div className="lg:col-span-7">
                            <p className="ltj-hero-stagger text-xs uppercase tracking-[0.22em] ltj-gold-ink font-medium mb-4">
                                La Toya Jackson · New York & Milan
                            </p>

                            <h1 className="ltj-hero-stagger font-serif text-5xl sm:text-6xl xl:text-7xl font-normal tracking-tight leading-[1.03] ltj-ink">
                                Co-Created Tailoring.
                                <span className="block italic font-normal text-[#383115]/85">
                                    Built to Endure.
                                </span>
                            </h1>

                            <p className="ltj-hero-stagger mt-6 text-sm md:text-base ltj-muted max-w-lg leading-relaxed">
                                Ready-to-wear capsules released every 45 days, customizable atelier pieces, authenticated archive auctions, and one garment donated for every qualifying order.
                            </p>

                            <div className="ltj-hero-stagger mt-9 flex flex-wrap items-center gap-4">
                                <Link
                                    href="/shop"
                                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-sm bg-[#383115] text-[#FAF5E4] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#4F451D] transition"
                                >
                                    Shop Collection <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                                <Link
                                    href="/studio"
                                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-sm border border-[#383115]/30 ltj-ink text-xs uppercase tracking-[0.18em] font-medium hover:border-[#383115] transition"
                                >
                                    Open Atelier
                                </Link>
                            </div>

                            {/* Quiet Hairline House Figures (No SaaS Boxes) */}
                            <div className="ltj-hero-stagger mt-12 pt-6 border-t border-[#383115]/15 grid grid-cols-3 gap-6 max-w-md">
                                <Link href="/creators" className="group">
                                    <div className="font-serif text-2xl sm:text-3xl ltj-ink tabular-nums">
                                        <AnimatedCounter value={metrics.communityDesigns || 0} />
                                    </div>
                                    <div className="text-[11px] ltj-muted mt-0.5 group-hover:ltj-ink transition">
                                        Creator designs
                                    </div>
                                </Link>
                                <Link href="/auctions" className="group">
                                    <div className="font-serif text-2xl sm:text-3xl ltj-ink tabular-nums">
                                        <AnimatedCounter value={metrics.activeAuctions || 0} />
                                    </div>
                                    <div className="text-[11px] ltj-muted mt-0.5 group-hover:ltj-ink transition">
                                        Live auctions
                                    </div>
                                </Link>
                                <Link href="/humanity-wall" className="group">
                                    <div className="font-serif text-2xl sm:text-3xl ltj-ink tabular-nums">
                                        <AnimatedCounter value={impactCount} />
                                    </div>
                                    <div className="text-[11px] ltj-muted mt-0.5 group-hover:ltj-ink transition">
                                        Garments donated
                                    </div>
                                </Link>
                            </div>
                        </div>

                        <div className="ltj-hero-stagger lg:col-span-5">
                            <EditorialHeroStage slides={heroSlides} every45Drop={every45Drop} />
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. Departments / Visual Category Rail */}
            <CategoryVisualRail categories={categories} />

            {/* 3. On The Runway — Clean 4-Column Full-Bleed Campaign Strip */}
            {runwayLooks.length > 0 && (
                <section className="max-w-[1440px] mx-auto px-6 py-12">
                    <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#383115]/15 pb-3 mb-7">
                        <h2 className="font-serif text-2xl sm:text-3xl ltj-ink">On The Runway</h2>
                        <span className="text-xs ltj-muted">Select a look to view fullscreen</span>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {runwayLooks.slice(0, 4).map((look, idx) => {
                            const poster = resolveRunwayPoster(look);
                            return (
                                <button
                                    key={look.id}
                                    type="button"
                                    onClick={() => setActiveRunwayIdx(idx)}
                                    className="group relative aspect-[3/4] rounded-sm overflow-hidden bg-[#383115] text-left cursor-pointer"
                                >
                                    {poster && (
                                        <img
                                            src={poster}
                                            alt={look.title}
                                            loading="lazy"
                                            className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-[1.04] transition-transform duration-700"
                                        />
                                    )}
                                    <div
                                        className="absolute inset-0 bg-gradient-to-t from-[#2A240E]/82 via-transparent to-transparent"
                                        aria-hidden="true"
                                    />
                                    <div className="relative z-10 h-full p-4 flex flex-col justify-between">
                                        <div className="flex justify-end">
                                            <span className="w-8 h-8 rounded-full bg-white/90 text-[#2C2611] flex items-center justify-center group-hover:scale-105 transition-transform">
                                                <Play className="w-3 h-3 fill-current ml-0.5" />
                                            </span>
                                        </div>
                                        <div>
                                            <div className="font-serif text-lg sm:text-xl text-white leading-tight">
                                                {look.title}
                                            </div>
                                            <p className="text-xs text-white/80 line-clamp-1 mt-1">
                                                {look.subtitle}
                                            </p>
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* 4. LTJ FAST Collection — Clean 4-Column Boutique Grid */}
            <section className="max-w-[1440px] mx-auto px-6 py-16">
                <MotionReveal className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#383115]/15 pb-3 mb-8">
                    <div>
                        <h2 className="font-serif text-3xl md:text-4xl ltj-ink">Ready-to-Wear</h2>
                        <p className="text-xs ltj-muted mt-1">Every 45 Days — small-batch silhouettes with multi-angle studio views.</p>
                    </div>
                    <Link
                        href="/shop?tier=fast"
                        className="text-xs ltj-ink font-medium underline underline-offset-4 inline-flex items-center gap-1"
                    >
                        Shop all {metrics.productCount ? `(${metrics.productCount})` : ''} <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                </MotionReveal>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
                    {featuredFast.map((product, idx) => (
                        <MotionReveal key={product.id} delayMs={Math.min(idx * 45, 220)} className="h-full">
                            <EditorialProductCard
                                product={product}
                                isWishlisted={wishlistProductIds.includes(product.id)}
                                onToggleWishlist={toggleWishlist}
                            />
                        </MotionReveal>
                    ))}
                </div>
            </section>

            {/* 5. Prestige Editions — Unboxed Editorial Split */}
            {featuredPrestige.length > 0 && (
                <section className="border-y border-[#383115]/12 bg-white/32">
                    <div className="max-w-[1440px] mx-auto px-6 py-20">
                        <MotionReveal className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#383115]/15 pb-3 mb-10">
                            <div>
                                <h2 className="font-serif text-3xl md:text-4xl ltj-ink">Prestige Editions</h2>
                                <p className="text-xs ltj-muted mt-1">Numbered Italian tailoring with embedded NFC provenance.</p>
                            </div>
                            <Link
                                href="/shop?tier=prestige"
                                className="text-xs ltj-ink font-medium underline underline-offset-4 inline-flex items-center gap-1"
                            >
                                Explore Prestige <ArrowUpRight className="w-3.5 h-3.5" />
                            </Link>
                        </MotionReveal>

                        <div className="grid md:grid-cols-2 gap-12">
                            {featuredPrestige.map((product, idx) => {
                                const img = product.thumbnail_url || product.image_url;
                                const price = Number(product.final_price || product.base_price || 0) * rate;
                                return (
                                    <MotionReveal key={product.id} delayMs={idx * 80}>
                                        <div className="grid sm:grid-cols-12 gap-6 items-center">
                                            <Link
                                                href={`/products/${product.slug}`}
                                                className="sm:col-span-6 block aspect-[4/5] rounded-sm overflow-hidden bg-[#EFE6DC]"
                                            >
                                                {img && (
                                                    <img
                                                        src={img}
                                                        alt={product.name}
                                                        loading="lazy"
                                                        className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-700"
                                                    />
                                                )}
                                            </Link>

                                            <div className="sm:col-span-6 space-y-4">
                                                <div className="text-[11px] uppercase tracking-[0.18em] ltj-gold-ink">
                                                    Edition · NFC Verified
                                                </div>
                                                <h3 className="font-serif text-2xl md:text-3xl ltj-ink leading-snug">
                                                    {product.name}
                                                </h3>
                                                <p className="text-sm ltj-muted leading-relaxed">
                                                    {product.description}
                                                </p>
                                                <div className="pt-2 text-lg font-medium ltj-ink tabular-nums">
                                                    {symbol}
                                                    {price.toLocaleString(undefined, {
                                                        minimumFractionDigits: 2,
                                                        maximumFractionDigits: 2,
                                                    })}
                                                </div>
                                                <Link
                                                    href={`/products/${product.slug}`}
                                                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] font-semibold ltj-ink border-b border-[#383115] pb-1 hover:text-[#383115]/70 transition"
                                                >
                                                    View piece <ArrowRight className="w-3.5 h-3.5" />
                                                </Link>
                                            </div>
                                        </div>
                                    </MotionReveal>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* 6. Co-Design & Community Voting */}
            <CreatorVotingBand designs={topDesigns} totalVotes={metrics.totalVotes || 0} />

            {/* 7. Live Archive Auctions */}
            <LiveAuctionsBand auctions={liveAuctions} />

            {/* 8. Pre-Owned & Exchange */}
            <ExchangePreviewBand listings={featuredExchanges} />

            {/* 9. Member Offers + Humanity Impact Ledger (Clean Balanced Split) */}
            <section className="max-w-[1440px] mx-auto px-6 py-16">
                <div className="grid lg:grid-cols-12 gap-10 items-center border-t border-[#383115]/15 pt-14">
                    <div className="lg:col-span-6 space-y-4">
                        <div className="text-[11px] uppercase tracking-[0.2em] text-emerald-800 font-medium">
                            Buy One, Give One
                        </div>
                        <h2 className="font-serif text-3xl sm:text-4xl ltj-ink leading-tight">
                            {impactCount > 0 ? (
                                <>
                                    <AnimatedCounter value={impactCount} /> essential garments funded directly from orders.
                                </>
                            ) : (
                                'One essential garment funded with every order.'
                            )}
                        </h2>
                        <p className="text-sm ltj-muted max-w-lg leading-relaxed">
                            Each qualifying purchase generates an audited contribution ID for locally procured clothing—verified strictly without beneficiary photography.
                        </p>
                        <div className="pt-2">
                            <Link
                                href="/humanity-wall"
                                className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] font-semibold text-emerald-900 border-b border-emerald-800 pb-1 hover:opacity-75 transition"
                            >
                                Inspect the ledger <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>
                    </div>

                    {offerDeck.length > 0 && (
                        <div className="lg:col-span-6">
                            <OfferDeckSlider offers={offerDeck} />
                        </div>
                    )}
                </div>
            </section>

            {/* 10. Every 45 Days Drop Alert */}
            <DropAlertBand dropName={every45Drop?.name} user={auth?.user} />

            <RunwayStoryModal
                looks={runwayLooks}
                activeIndex={activeRunwayIdx}
                onClose={() => setActiveRunwayIdx(null)}
            />
        </AppLayout>
    );
}
