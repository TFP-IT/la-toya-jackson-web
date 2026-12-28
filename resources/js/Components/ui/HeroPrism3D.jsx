import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import AnimatedCounter from '@/Components/ui/AnimatedCounter';

const HeroArtifact3D = lazy(() => import('@/Components/3d/HeroArtifact3D'));

function ArtifactFallbackSVG() {
    return (
        <div className="h-48 sm:h-52 flex items-center justify-center">
            <svg viewBox="0 0 120 120" className="w-28 h-28" fill="none" aria-hidden="true">
                <polygon
                    points="60,12 96,46 60,108 24,46"
                    stroke="rgba(231, 200, 136, 0.82)"
                    strokeWidth="1.5"
                    fill="rgba(231, 200, 136, 0.08)"
                />
                <circle cx="60" cy="54" r="38" stroke="rgba(231, 200, 136, 0.35)" strokeWidth="1" />
                <circle cx="60" cy="54" r="24" stroke="rgba(52, 211, 153, 0.45)" strokeWidth="1" />
            </svg>
        </div>
    );
}

function CountdownCells({ launchDate, fallbackCountdown }) {
    const target = useMemo(
        () => (launchDate ? new Date(launchDate).getTime() : Date.now() + 18 * 86400000),
        [launchDate]
    );
    const [now, setNow] = useState(Date.now());

    useEffect(() => {
        if (fallbackCountdown) {
            return undefined;
        }
        const id = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(id);
    }, [fallbackCountdown]);

    const diff = Math.max(0, target - now);
    const values = fallbackCountdown || {
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
    };

    const items = [
        ['Days', values.days, false],
        ['Hrs', values.hours, false],
        ['Min', values.minutes, false],
        ['Sec', values.seconds, true],
    ];

    return (
        <div className="mt-5 grid grid-cols-4 gap-2.5">
            {items.map(([label, val, isTick]) => {
                const padded = String(val).padStart(2, '0');
                return (
                    <div key={label} className="ltj-glass-well rounded-xl py-2.5 px-2 text-center overflow-hidden">
                        <div
                            key={isTick ? padded : label}
                            className={`font-mono text-lg sm:text-xl font-medium text-[#E7C888] tabular-nums ${
                                isTick ? 'ltj-tick-in' : ''
                            }`}
                        >
                            {padded}
                        </div>
                        <div className="text-[9px] uppercase tracking-[0.18em] text-[#B4ADA2] mt-0.5">
                            {label}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

export default function HeroPrism3D({ every45Drop, countdown, humanityCount = 0 }) {
    const stageRef = useRef(null);
    const cardRef = useRef(null);
    const backPlateRef = useRef(null);
    const tagCardRef = useRef(null);
    const [webglReady, setWebglReady] = useState(true);

    const handleMouseMove = (e) => {
        if (
            typeof window === 'undefined' ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
            window.matchMedia('(hover: none)').matches
        ) {
            return;
        }
        const el = stageRef.current;
        if (!el) return;

        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;

        const rx = (-ny * 6 + 1.2).toFixed(2);
        const ry = (nx * 8 - 2.0).toFixed(2);
        const px = nx * 10;
        const py = ny * 8;

        if (cardRef.current) {
            cardRef.current.style.transform = `perspective(1200px) rotateY(${ry}deg) rotateX(${rx}deg)`;
        }
        if (backPlateRef.current) {
            backPlateRef.current.style.transform = `translate3d(${(-12 - px * 0.4).toFixed(1)}px, ${(12 - py * 0.4).toFixed(1)}px, 0)`;
        }
        if (tagCardRef.current) {
            tagCardRef.current.style.transform = `translate3d(${(px * 0.6).toFixed(1)}px, ${(py * 0.6).toFixed(1)}px, 0)`;
        }
    };

    const handleMouseLeave = () => {
        if (cardRef.current) {
            cardRef.current.style.transform = 'perspective(1200px) rotateY(-2deg) rotateX(1.2deg)';
        }
        if (backPlateRef.current) {
            backPlateRef.current.style.transform = 'translate3d(-12px, 12px, 0)';
        }
        if (tagCardRef.current) {
            tagCardRef.current.style.transform = 'translate3d(0px, 0px, 0)';
        }
    };

    return (
        <div
            ref={stageRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="relative mx-auto w-full max-w-[460px] py-4 sm:pt-4 sm:pb-12 select-none"
        >
            <div className="relative">
                {/* Back Champagne-Framed Obsidian Filigree Plate */}
                <div
                    ref={backPlateRef}
                    className="hidden sm:block absolute inset-3 rounded-3xl border border-[#E7C888]/30 bg-gradient-to-br from-[#231C11]/90 to-[#0B0A08]/95"
                    style={{
                        transform: 'translate3d(-12px, 12px, 0)',
                        boxShadow: '0 24px 48px -20px rgba(0, 0, 0, 0.75)',
                        transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                    aria-hidden="true"
                />

                {/* Center Smoked Crystal Release Card + Interactive WebGL 3D Artifact */}
                <div
                    ref={cardRef}
                    className="ltj-glass-elevated rounded-3xl p-6 sm:px-7 sm:pt-6 sm:pb-11 relative"
                    style={{
                        transform: 'perspective(1200px) rotateY(-2deg) rotateX(1.2deg)',
                        transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                >
                    <div className="flex items-center justify-between border-b border-[#E7C888]/20 pb-3.5">
                        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#E7C888]">
                            Season 01 · 45-Day Release
                        </span>
                        <span className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/15 border border-emerald-400/30 text-emerald-200">
                            <span className="inline-flex rounded-full h-2 w-2 bg-emerald-400 ltj-pulse-ring" />
                            Active
                        </span>
                    </div>

                    {/* Interactive Three.js Glass Crystal & Gold Gimbal Viewport */}
                    <div className="mt-4 rounded-2xl ltj-glass-well overflow-hidden border border-[#E7C888]/20">
                        {webglReady ? (
                            <Suspense fallback={<ArtifactFallbackSVG />}>
                                <HeroArtifact3D onUnavailable={() => setWebglReady(false)} />
                            </Suspense>
                        ) : (
                            <ArtifactFallbackSVG />
                        )}
                    </div>

                    <div className="mt-4">
                        <div className="text-[11px] uppercase tracking-[0.18em] text-[#B4ADA2]">
                            Current Capsule
                        </div>
                        <h2 className="font-serif text-2xl sm:text-3xl text-[#F5EFE6] mt-0.5">
                            {every45Drop?.name || 'Every 45 - Drop 01'}
                        </h2>
                    </div>

                    <CountdownCells launchDate={every45Drop?.launch_date} fallbackCountdown={countdown} />

                    <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 text-[#F5EFE6]">
                            <ShieldCheck className="w-4 h-4 text-[#E7C888]" />
                            <span>Serialized NFC Tag</span>
                        </div>
                        <span className="font-mono text-[10px] text-[#B4ADA2]">
                            90% FAST · 10% PRESTIGE
                        </span>
                    </div>
                </div>

                {/* Overlapping Bottom-Right Collector Impact Tag Card */}
                <div
                    ref={tagCardRef}
                    className="ltj-glass-prestige rounded-2xl px-4 py-3 mt-4 sm:mt-0 sm:absolute sm:-bottom-8 sm:-right-4 flex items-center gap-3 max-w-[260px]"
                    style={{
                        transform: 'translate3d(0px, 0px, 0)',
                        transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                >
                    <div>
                        <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#E7C888]">
                            Buy One, Give One
                        </div>
                        <div className="text-xs text-[#F5EFE6] mt-0.5">
                            {humanityCount > 0 ? (
                                <>
                                    <AnimatedCounter value={humanityCount} /> verified garments funded
                                </>
                            ) : (
                                'Every order funds a garment'
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
