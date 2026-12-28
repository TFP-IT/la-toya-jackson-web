import { useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import AnimatedCounter from '@/Components/ui/AnimatedCounter';

export default function HeroPrism3D({ every45Drop, countdown, humanityCount = 0 }) {
    const stageRef = useRef(null);
    const [tilt, setTilt] = useState({ rx: 3, ry: -6, px: 0, py: 0 });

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
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;

        setTilt({
            rx: Number((-ny * 10 + 2).toFixed(2)),
            ry: Number((nx * 12 - 4).toFixed(2)),
            px: Number((nx * 14).toFixed(1)),
            py: Number((ny * 10).toFixed(1)),
        });
    };

    const handleMouseLeave = () => {
        setTilt({ rx: 3, ry: -6, px: 0, py: 0 });
    };

    const countdownItems = [
        ['Days', countdown.days, false],
        ['Hrs', countdown.hours, false],
        ['Min', countdown.minutes, false],
        ['Sec', countdown.seconds, true],
    ];

    return (
        <div
            ref={stageRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="ltj-stage-3d relative mx-auto w-full max-w-[460px] py-4 sm:py-8 select-none"
        >
            <div
                className="ltj-preserve-3d relative"
                style={{
                    transform: `rotateY(${tilt.ry}deg) rotateX(${tilt.rx}deg)`,
                    transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
            >
                {/* Back Atelier Matte Paper Plate (parallax depth -28px) */}
                <div
                    className="hidden sm:block absolute inset-3 rounded-3xl border border-[#161618]/10 bg-[#EAE6DC]"
                    style={{
                        transform: `translateZ(-28px) translateX(${(-14 - tilt.px * 0.45).toFixed(1)}px) translateY(${(14 - tilt.py * 0.45).toFixed(1)}px)`,
                        boxShadow: '0 24px 48px -20px rgba(22, 22, 24, 0.14)',
                        transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                    aria-hidden="true"
                />

                {/* Center Frosted Porcelain Release Card */}
                <div
                    className="ltj-glass-elevated rounded-3xl p-7 sm:p-8 relative"
                    style={{ transform: 'translateZ(0px)' }}
                >
                    <div className="flex items-center justify-between border-b border-[#161618]/10 pb-4">
                        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#72532B]">
                            Season 01 · 45-Day Release
                        </span>
                        <span className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-emerald-950/[0.07] border border-emerald-800/20 text-[#1E4D3B]">
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full rounded-full bg-[#1E4D3B] ltj-pulse-ring" />
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#1E4D3B]" />
                            </span>
                            Active
                        </span>
                    </div>

                    <div className="mt-6">
                        <div className="text-[11px] uppercase tracking-[0.18em] text-[#5E5B55]">
                            Current Capsule
                        </div>
                        <h2 className="font-serif text-2xl sm:text-3xl text-[#161618] mt-1">
                            {every45Drop?.name || 'Every 45 - Drop 01'}
                        </h2>
                    </div>

                    <div className="mt-6 grid grid-cols-4 gap-2.5">
                        {countdownItems.map(([label, val, animateTick]) => {
                            const padded = String(val).padStart(2, '0');
                            return (
                                <div key={label} className="ltj-glass-well rounded-xl py-3 px-2 text-center overflow-hidden">
                                    <div
                                        key={animateTick ? padded : label}
                                        className={`font-mono text-xl sm:text-2xl font-medium text-[#161618] tabular-nums ${
                                            animateTick ? 'ltj-tick-in' : ''
                                        }`}
                                    >
                                        {padded}
                                    </div>
                                    <div className="text-[9px] uppercase tracking-[0.18em] text-[#5E5B55] mt-0.5">
                                        {label}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-6 pt-5 border-t border-[#161618]/10 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 text-[#161618]">
                            <ShieldCheck className="w-4 h-4 text-[#8C6A3D]" />
                            <span>Serialized NFC Tag</span>
                        </div>
                        <span className="font-mono text-[10px] text-[#5E5B55]">
                            90% FAST · 10% PRESTIGE
                        </span>
                    </div>
                </div>

                {/* Overlapping Bottom-Right Tag Card (foreground parallax +30px) */}
                <div
                    className="ltj-glass-dark rounded-2xl px-4 py-3 mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:-right-4 flex items-center gap-3 max-w-[260px]"
                    style={{
                        transform: `translateZ(30px) translateX(${(tilt.px * 0.65).toFixed(1)}px) translateY(${(tilt.py * 0.65).toFixed(1)}px)`,
                        transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                >
                    <div>
                        <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#D7BE94]">
                            Buy One, Give One
                        </div>
                        <div className="text-xs text-[#F6F4EF]/90 mt-0.5">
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
