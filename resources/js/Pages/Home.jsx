import { Head, Link } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import HeroPrism3D from '@/Components/ui/HeroPrism3D';
import ProductVisualStage from '@/Components/ui/ProductVisualStage';
import { ArrowUpRight, Crown, HeartHandshake, Palette, ShieldCheck } from 'lucide-react';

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
    const impactTotal = (metrics.humanityImpacts || 0) + 12480;

    return (
        <AppLayout>
            <Head title="The Fashion Democracy" />

            {/* Asymmetric Architectural 3D Glass Hero */}
            <section className="relative overflow-hidden border-b border-white/[0.08]">
                <div className="max-w-[1440px] mx-auto px-6 py-16 md:py-24 lg:py-28">
                    <div className="grid lg:grid-cols-12 items-center gap-12 lg:gap-10">
                        {/* Left Editorial Statement */}
                        <div className="lg:col-span-7 text-center lg:text-left">
                            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full ltj-glass-well text-[10px] font-mono uppercase tracking-[0.32em] text-[#DFC38D] mb-7">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#C8A96E]" />
                                La Toya Jackson · Maison FAST
                            </div>

                            <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl xl:text-[5.25rem] font-normal tracking-tight leading-[0.98] text-[#F6F2EB]">
                                The Fashion{' '}
                                <span className="italic text-[#DFC38D] block sm:inline">Democracy</span>
                            </h1>

                            <p className="mt-7 text-sm md:text-base text-white/65 max-w-xl mx-auto lg:mx-0 leading-relaxed tracking-wide">
                                Fashion for All. Designed by All. Co-create signature silhouettes, authenticate serialized Prestige couture, and power verified Buy One, Give One humanitarian impact.
                            </p>

                            <div className="mt-10 flex flex-wrap items-center justify-center lg:justify-start gap-4">
                                <GlassButton href="/shop" variant="ivory" size="lg" rounded="xl">
                                    Explore Collection <ArrowUpRight className="w-3.5 h-3.5" />
                                </GlassButton>
                                <GlassButton href="/studio" variant="glass" size="lg" rounded="xl">
                                    <Palette className="w-3.5 h-3.5 text-[#C8A96E]" /> Enter Studio
                                </GlassButton>
                            </div>

                            {/* Architectural Telemetry Dock */}
                            <div className="mt-12 grid grid-cols-3 gap-3 max-w-lg mx-auto lg:mx-0">
                                <div className="ltj-glass-panel rounded-xl px-4 py-3 text-left">
                                    <div className="font-mono text-lg sm:text-xl text-[#DFC38D] tabular-nums">
                                        {metrics.communityDesigns || 0}
                                    </div>
                                    <div className="text-[10px] uppercase tracking-[0.18em] text-white/50 mt-0.5">
                                        Creator Concepts
                                    </div>
                                </div>
                                <div className="ltj-glass-panel rounded-xl px-4 py-3 text-left">
                                    <div className="font-mono text-lg sm:text-xl text-[#F6F2EB] tabular-nums">
                                        {metrics.activeAuctions || 0}
                                    </div>
                                    <div className="text-[10px] uppercase tracking-[0.18em] text-white/50 mt-0.5">
                                        Live Vault Auctions
                                    </div>
                                </div>
                                <div className="ltj-glass-panel rounded-xl px-4 py-3 text-left">
                                    <div className="font-mono text-lg sm:text-xl text-emerald-300 tabular-nums">
                                        1:1
                                    </div>
                                    <div className="text-[10px] uppercase tracking-[0.18em] text-white/50 mt-0.5">
                                        Verified Impact
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Interactive 3D Glass Prism Monolith */}
                        <div className="lg:col-span-5">
                            <HeroPrism3D
                                every45Drop={every45Drop}
                                countdown={countdown}
                                humanityCount={impactTotal}
                            />
                        </div>
                    </div>
                </div>

                {/* Release Action Dock */}
                <div className="border-t border-white/[0.08] bg-black/45 backdrop-blur-md">
                    <div className="max-w-[1440px] mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs">
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-[#C8A96E]">
                                Active Sprint
                            </span>
                            <span className="text-white/75">{every45Drop?.name || 'Every 45 - Drop 01'}</span>
                        </div>
                        <Link
                            href="/creators"
                            className="text-[10px] uppercase tracking-[0.24em] text-[#DFC38D] hover:text-white inline-flex items-center gap-1.5 transition"
                        >
                            Vote On Drop 02 <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* The 6 Pillars — 3D Sculpted Bento Matrix */}
            <section className="max-w-[1440px] mx-auto px-6 pt-20 pb-6">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    {[
                        ['01', 'Design', 'Your imagination becomes fashion'],
                        ['02', 'Decide', 'Your voice shapes collections'],
                        ['03', 'Earn', 'Creativity earns LTJ Points'],
                        ['04', 'Wear', 'Affordable premium craft'],
                        ['05', 'Give', 'Buy One. Give One.'],
                        ['06', 'Belong', 'Part of a global legacy'],
                    ].map(([num, title, sub]) => (
                        <GlassCard key={title} tilt interactive className="p-6 text-center">
                            <div className="font-mono text-[10px] tracking-[0.25em] text-white/35 mb-2">{num}</div>
                            <div className="font-serif text-lg tracking-[0.14em] text-[#DFC38D]">{title}</div>
                            <div className="text-[11px] text-white/55 mt-1.5 leading-relaxed">{sub}</div>
                        </GlassCard>
                    ))}
                </div>
            </section>

            {/* LTJ FAST Collection — 3D Frosted Showcase Grid */}
            <section className="max-w-[1440px] mx-auto px-6 py-20">
                <div className="flex flex-wrap items-end justify-between gap-4 mb-10 border-b border-white/[0.08] pb-6">
                    <div>
                        <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#C8A96E]">
                            90% Allocation · Rapid Luxury
                        </span>
                        <h2 className="mt-2 font-serif text-3xl md:text-5xl text-[#F6F2EB]">LTJ FAST Collection</h2>
                    </div>
                    <GlassButton href="/shop?tier=fast" variant="glass" size="sm">
                        View All <ArrowUpRight className="w-3.5 h-3.5" />
                    </GlassButton>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {featuredFast.map((product) => (
                        <Link
                            key={product.id}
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
                                        <h3 className="font-serif text-lg tracking-wide text-[#F6F2EB] group-hover:text-[#DFC38D] transition">
                                            {product.name}
                                        </h3>
                                        <p className="text-xs text-white/50 mt-1 line-clamp-2">
                                            {product.collection?.name || 'Every 45 Drop'}
                                        </p>
                                    </div>

                                    <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-3.5">
                                        <span className="font-serif text-xl text-[#DFC38D]">
                                            ${Number(product.base_price).toFixed(2)}
                                        </span>
                                        <span className="text-[10px] uppercase tracking-[0.2em] text-white/55 group-hover:text-[#F6F2EB] inline-flex items-center gap-1 transition">
                                            {product.is_customizable ? 'Tailor' : 'Discover'} <ArrowUpRight className="w-3 h-3" />
                                        </span>
                                    </div>
                                </div>
                            </GlassCard>
                        </Link>
                    ))}
                </div>
            </section>

            {/* LTJ Prestige Vault — Smoked Champagne Quartz Showcase */}
            <section className="border-y border-[#C8A96E]/20 bg-black/35 backdrop-blur-sm">
                <div className="max-w-[1440px] mx-auto px-6 py-24">
                    <div className="text-center max-w-2xl mx-auto mb-14">
                        <div className="w-11 h-11 rounded-2xl ltj-glass-prestige flex items-center justify-center mx-auto mb-4">
                            <Crown className="w-5 h-5 text-[#DFC38D]" />
                        </div>
                        <span className="text-[10px] font-mono uppercase tracking-[0.36em] text-[#C8A96E]">
                            Own A Piece Of The Legacy
                        </span>
                        <h2 className="mt-3 font-serif text-4xl md:text-5xl text-[#F6F2EB]">LTJ Prestige Vault</h2>
                        <p className="mt-4 text-xs md:text-sm text-white/60 leading-relaxed">
                            10% limited allocation. Serialized Italian craftsmanship sealed with cryptographic RFID/NFC Digital Passports.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                        {featuredPrestige.map((product) => (
                            <GlassCard key={product.id} variant="prestige" tilt interactive className="p-7 md:p-9">
                                <div className="flex flex-col justify-between h-full gap-6">
                                    <ProductVisualStage
                                        product={product}
                                        heightClass="h-48"
                                        badge="NFC Authenticated"
                                    />

                                    <div>
                                        <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.22em] text-[#DFC38D] mb-2">
                                            <ShieldCheck className="w-3.5 h-3.5" /> Serialized Vault Piece
                                        </div>
                                        <h3 className="font-serif text-2xl md:text-3xl text-[#F6F2EB]">{product.name}</h3>
                                        <p className="mt-2.5 text-xs md:text-sm text-white/60 leading-relaxed">
                                            {product.description}
                                        </p>
                                    </div>

                                    <div className="flex items-center justify-between border-t border-white/[0.1] pt-5">
                                        <span className="font-serif text-2xl text-[#DFC38D]">
                                            ${Number(product.base_price).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                        </span>
                                        <GlassButton href="/auctions" variant="gold" size="sm">
                                            Enter Vault <ArrowUpRight className="w-3.5 h-3.5" />
                                        </GlassButton>
                                    </div>
                                </div>
                            </GlassCard>
                        ))}
                    </div>
                </div>
            </section>

            {/* Humanitarian Statement — Frosted Emerald Vault */}
            <section className="max-w-[1440px] mx-auto px-6 py-24">
                <GlassCard variant="emerald" className="p-10 md:p-16 text-center max-w-4xl mx-auto">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-400/15 border border-emerald-400/35 flex items-center justify-center mx-auto mb-5">
                        <HeartHandshake className="w-6 h-6 text-emerald-300" />
                    </div>
                    <div className="text-[10px] font-mono uppercase tracking-[0.34em] text-emerald-300">
                        LTJ Humanity · Verified Ledger
                    </div>
                    <div className="mt-4 font-serif text-6xl md:text-7xl text-[#F6F2EB] tabular-nums">
                        {impactTotal.toLocaleString()}
                    </div>
                    <p className="mt-4 text-xs md:text-sm text-white/65 max-w-lg mx-auto leading-relaxed">
                        You Wear. Someone Else Smiles. Every qualifying order funds a new, locally procured essential garment across 6 active territories with strict beneficiary dignity.
                    </p>
                    <div className="mt-8">
                        <GlassButton href="/humanity-wall" variant="glass" size="lg">
                            View Digital Humanity Wall <ArrowUpRight className="w-3.5 h-3.5 text-emerald-300" />
                        </GlassButton>
                    </div>
                </GlassCard>
            </section>
        </AppLayout>
    );
}
