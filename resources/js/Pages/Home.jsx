import { Head, Link } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import AnimatedCounter from '@/Components/ui/AnimatedCounter';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import HeroPrism3D from '@/Components/ui/HeroPrism3D';
import MotionReveal from '@/Components/ui/MotionReveal';
import ProductVisualStage from '@/Components/ui/ProductVisualStage';
import { ArrowUpRight, HeartHandshake, Palette, ShieldCheck } from 'lucide-react';

function useCountdown(targetDate) {
    const target = useMemo(
        () => (targetDate ? new Date(targetDate).getTime() : Date.now() + 18 * 86400000),
        [targetDate]
    );
    const [now, setNow] = useState(Date.now());

    useEffect(() => {
        const id = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(id);
    }, []);

    const diff = Math.max(0, target - now);
    return {
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
    };
}

export default function Home({ every45Drop, featuredFast = [], featuredPrestige = [], metrics = {} }) {
    const countdown = useCountdown(every45Drop?.launch_date);
    const impactCount = metrics.humanityImpacts || 0;

    return (
        <AppLayout>
            <Head title="Collection & Atelier" />

            {/* Editorial Split Hero */}
            <section className="relative overflow-hidden border-b border-[#161618]/10">
                <div className="max-w-[1440px] mx-auto px-6 py-16 md:py-24 lg:py-28">
                    <div className="grid lg:grid-cols-12 items-center gap-12 lg:gap-10">
                        <MotionReveal className="lg:col-span-7 text-center lg:text-left">
                            <span className="inline-block font-mono text-[10px] uppercase tracking-[0.26em] text-[#72532B] mb-5">
                                La Toya Jackson · Maison FAST
                            </span>

                            <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl font-normal tracking-tight leading-[1.02] text-[#161618]">
                                Co-Created Tailoring.{' '}
                                <span className="italic text-[#8C6A3D] block sm:inline">Built to Endure.</span>
                            </h1>

                            <p className="mt-6 text-sm md:text-base text-[#5E5B55] max-w-xl mx-auto lg:mx-0 leading-relaxed">
                                Ready-to-wear capsules released every 45 days, customizable atelier garments, NFC-verified couture editions, and direct order-matched giving.
                            </p>

                            <div className="mt-9 flex flex-wrap items-center justify-center lg:justify-start gap-4">
                                <GlassButton href="/shop" variant="primary" size="lg" rounded="xl">
                                    Explore Catalog{' '}
                                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                                </GlassButton>
                                <GlassButton href="/studio" variant="glass" size="lg" rounded="xl">
                                    <Palette className="w-3.5 h-3.5 text-[#8C6A3D]" /> Open Atelier
                                </GlassButton>
                            </div>

                            {/* Live House Summary */}
                            <div className="mt-12 grid grid-cols-3 gap-3.5 max-w-lg mx-auto lg:mx-0">
                                <div className="ltj-glass-panel rounded-xl px-4 py-3.5 text-left transition-transform duration-300 hover:-translate-y-0.5">
                                    <div className="font-mono text-lg sm:text-xl text-[#161618]">
                                        <AnimatedCounter value={metrics.communityDesigns || 0} />
                                    </div>
                                    <div className="text-[10px] uppercase tracking-[0.14em] text-[#5E5B55] mt-0.5">
                                        Community Designs
                                    </div>
                                </div>
                                <div className="ltj-glass-panel rounded-xl px-4 py-3.5 text-left transition-transform duration-300 hover:-translate-y-0.5">
                                    <div className="font-mono text-lg sm:text-xl text-[#161618]">
                                        <AnimatedCounter value={metrics.activeAuctions || 0} />
                                    </div>
                                    <div className="text-[10px] uppercase tracking-[0.14em] text-[#5E5B55] mt-0.5">
                                        Archive Lots
                                    </div>
                                </div>
                                <div className="ltj-glass-panel rounded-xl px-4 py-3.5 text-left transition-transform duration-300 hover:-translate-y-0.5">
                                    <div className="font-mono text-lg sm:text-xl text-[#1E4D3B]">
                                        <AnimatedCounter value={impactCount} />
                                    </div>
                                    <div className="text-[10px] uppercase tracking-[0.14em] text-[#5E5B55] mt-0.5">
                                        Verified Impacts
                                    </div>
                                </div>
                            </div>
                        </MotionReveal>

                        <MotionReveal delayMs={120} className="lg:col-span-5">
                            <HeroPrism3D
                                every45Drop={every45Drop}
                                countdown={countdown}
                                humanityCount={impactCount}
                            />
                        </MotionReveal>
                    </div>
                </div>

                <div className="border-t border-[#161618]/10 bg-white/45 backdrop-blur-sm">
                    <div className="max-w-[1440px] mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs">
                        <div className="flex items-center gap-3">
                            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#72532B]">
                                Current Release
                            </span>
                            <span className="text-[#161618] font-medium">
                                {every45Drop?.name || 'Every 45 - Drop 01'}
                            </span>
                        </div>
                        <Link
                            href="/creators"
                            className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#161618] hover:text-[#8C6A3D] inline-flex items-center gap-1.5 transition group"
                        >
                            Vote on Upcoming Pieces{' '}
                            <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Editorial House Structure (3 Clean Pillars) */}
            <section className="max-w-[1440px] mx-auto px-6 pt-20 pb-4">
                <div className="grid md:grid-cols-3 gap-5">
                    {[
                        ['01', 'Co-Design Atelier', 'Customize sleeves, panels, hardware finishes, and fabric palettes while preserving signature house tailoring.'],
                        ['02', '45-Day Seasonal Cadence', 'Small-batch FAST ready-to-wear paired with numbered Prestige couture backed by digital NFC provenance.'],
                        ['03', 'Buy One, Give One', 'Every qualifying purchase allocates a locally procured essential garment through audited regional partners.'],
                    ].map(([num, title, desc], idx) => (
                        <MotionReveal key={title} delayMs={idx * 90}>
                            <GlassCard tilt interactive className="p-7 h-full">
                                <div className="font-mono text-[10px] tracking-[0.22em] text-[#8C6A3D] mb-2">{num}</div>
                                <h2 className="font-serif text-xl text-[#161618]">{title}</h2>
                                <p className="text-xs text-[#5E5B55] mt-2 leading-relaxed">{desc}</p>
                            </GlassCard>
                        </MotionReveal>
                    ))}
                </div>
            </section>

            {/* LTJ FAST Collection */}
            <section className="max-w-[1440px] mx-auto px-6 py-20">
                <MotionReveal className="flex flex-wrap items-end justify-between gap-4 mb-10 border-b border-[#161618]/10 pb-6">
                    <div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#72532B]">
                            90% Allocation · Ready-to-Wear
                        </span>
                        <h2 className="mt-2 font-serif text-3xl md:text-5xl text-[#161618]">LTJ FAST Collection</h2>
                    </div>
                    <GlassButton href="/shop?tier=fast" variant="glass" size="sm">
                        View All <ArrowUpRight className="w-3.5 h-3.5" />
                    </GlassButton>
                </MotionReveal>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {featuredFast.map((product, idx) => (
                        <MotionReveal key={product.id} delayMs={idx * 70} className="h-full">
                            <Link
                                href={product.is_customizable ? '/studio' : '/shop'}
                                className="group block h-full"
                            >
                                <GlassCard tilt interactive className="p-5 h-full flex flex-col justify-between gap-5">
                                    <ProductVisualStage
                                        product={product}
                                        heightClass="h-44"
                                        badge={product.is_customizable ? 'Customizable' : 'FAST'}
                                    />

                                    <div className="flex-1 flex flex-col justify-between">
                                        <div>
                                            <h3 className="font-serif text-lg text-[#161618] group-hover:text-[#72532B] transition">
                                                {product.name}
                                            </h3>
                                            <p className="text-xs text-[#5E5B55] mt-1">
                                                {product.collection?.name || 'Every 45 Drop'}
                                            </p>
                                        </div>

                                        <div className="mt-5 flex items-center justify-between border-t border-[#161618]/10 pt-3.5">
                                            <span className="font-serif text-xl text-[#161618]">
                                                ${Number(product.base_price).toFixed(2)}
                                            </span>
                                            <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#5E5B55] group-hover:text-[#161618] inline-flex items-center gap-1 transition">
                                                {product.is_customizable ? 'Customize' : 'View'}{' '}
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

            {/* Dark Editorial Contrast Band: LTJ Prestige Couture */}
            <section className="bg-[#161618] text-[#F6F4EF] border-y border-[#161618]">
                <div className="max-w-[1440px] mx-auto px-6 py-24">
                    <MotionReveal className="text-center max-w-2xl mx-auto mb-14">
                        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#D7BE94]">
                            10% Limited Allocation
                        </span>
                        <h2 className="mt-3 font-serif text-4xl md:text-5xl text-[#F6F4EF]">LTJ Prestige Editions</h2>
                        <p className="mt-4 text-xs md:text-sm text-white/65 leading-relaxed">
                            Numbered Italian atelier tailoring paired with cryptographic RFID and NFC digital ownership certificates.
                        </p>
                    </MotionReveal>

                    <div className="grid md:grid-cols-2 gap-8">
                        {featuredPrestige.map((product, idx) => (
                            <MotionReveal key={product.id} delayMs={idx * 100}>
                                <GlassCard variant="dark" tilt interactive className="p-7 md:p-9 h-full">
                                    <div className="flex flex-col justify-between h-full gap-6">
                                        <ProductVisualStage
                                            product={product}
                                            heightClass="h-48"
                                            badge="NFC Authenticated"
                                            darkSurface
                                        />

                                        <div>
                                            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#D7BE94] mb-2">
                                                <ShieldCheck className="w-3.5 h-3.5" /> Numbered Edition
                                            </div>
                                            <h3 className="font-serif text-2xl md:text-3xl text-[#F6F4EF]">{product.name}</h3>
                                            <p className="mt-2.5 text-xs md:text-sm text-white/65 leading-relaxed">
                                                {product.description}
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-between border-t border-white/10 pt-5">
                                            <span className="font-serif text-2xl text-[#D7BE94]">
                                                ${Number(product.base_price).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                            </span>
                                            <GlassButton href="/auctions" variant="ivory" size="sm">
                                                View Archive <ArrowUpRight className="w-3.5 h-3.5" />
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
                        <div className="w-11 h-11 rounded-2xl bg-[#1E4D3B]/10 border border-[#1E4D3B]/20 flex items-center justify-center mx-auto mb-5">
                            <HeartHandshake className="w-5 h-5 text-[#1E4D3B]" />
                        </div>
                        <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#1E4D3B]">
                            Verified Order-Matched Giving
                        </div>
                        <h2 className="mt-3 font-serif text-4xl md:text-5xl text-[#161618]">
                            {impactCount > 0 ? (
                                <>
                                    <AnimatedCounter value={impactCount} /> Garments Funded to Date
                                </>
                            ) : (
                                'One Garment Funded With Every Order'
                            )}
                        </h2>
                        <p className="mt-4 text-xs md:text-sm text-[#5E5B55] max-w-lg mx-auto leading-relaxed">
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
        </AppLayout>
    );
}
