import { Crown, HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react';

export default function HeroPrism3D({ every45Drop, countdown, humanityCount = 12480 }) {
    return (
        <div className="ltj-stage-3d relative mx-auto w-full max-w-[460px] py-6 sm:py-10 select-none">
            {/* Soft aura behind the 3D glass prism assembly */}
            <div
                className="pointer-events-none absolute inset-4 rounded-full blur-3xl opacity-70"
                style={{
                    background:
                        'radial-gradient(circle at 50% 45%, rgba(200, 169, 110, 0.25) 0%, rgba(16, 185, 129, 0.08) 55%, transparent 78%)',
                }}
                aria-hidden="true"
            />

            <div className="ltj-preserve-3d ltj-float-3d relative">
                {/* Back structural plane (Z = -28px) */}
                <div
                    className="hidden sm:block absolute inset-3 rounded-3xl border border-white/[0.08] bg-white/[0.02] backdrop-blur-sm"
                    style={{ transform: 'translateZ(-28px) translateX(-16px) translateY(14px)' }}
                    aria-hidden="true"
                />

                {/* Primary Center Frosted Glass Monolith */}
                <div
                    className="ltj-glass-prestige rounded-3xl p-7 sm:p-8 relative"
                    style={{ transform: 'translateZ(0px)' }}
                >
                    <div className="flex items-center justify-between border-b border-white/10 pb-4">
                        <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.26em] text-[#DFC38D]">
                            <Crown className="w-3.5 h-3.5" /> Every 45 Protocol
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono uppercase tracking-[0.2em] bg-emerald-500/15 border border-emerald-400/30 text-emerald-200">
                            Live Cycle
                        </span>
                    </div>

                    <div className="mt-6">
                        <div className="text-[10px] uppercase tracking-[0.24em] text-white/45">Next Global Drop</div>
                        <h2 className="font-serif text-2xl sm:text-3xl text-[#F6F2EB] mt-1">
                            {every45Drop?.name || 'Every 45 - Drop 01'}
                        </h2>
                    </div>

                    {/* Recessed 3D countdown cells */}
                    <div className="mt-6 grid grid-cols-4 gap-2.5">
                        {[
                            ['Days', countdown.days],
                            ['Hrs', countdown.hours],
                            ['Min', countdown.minutes],
                            ['Sec', countdown.seconds],
                        ].map(([label, val]) => (
                            <div key={label} className="ltj-glass-well rounded-xl py-3 px-2 text-center">
                                <div className="font-mono text-xl sm:text-2xl font-medium text-[#DFC38D] tabular-nums">
                                    {String(val).padStart(2, '0')}
                                </div>
                                <div className="text-[9px] uppercase tracking-[0.2em] text-white/40 mt-0.5">{label}</div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 text-white/75">
                            <ShieldCheck className="w-4 h-4 text-[#C8A96E]" />
                            <span>RFID / NFC Passport</span>
                        </div>
                        <span className="font-mono text-[10px] text-[#C8A96E]">90% FAST · 10% PRESTIGE</span>
                    </div>
                </div>

                {/* Foreground Floating Glass Badge Plane (Z = 34px) */}
                <div
                    className="ltj-glass-emerald rounded-2xl px-4 py-3 mt-4 sm:mt-0 sm:absolute sm:-bottom-6 sm:-right-4 flex items-center gap-3 max-w-[260px]"
                    style={{ transform: 'translateZ(34px)' }}
                >
                    <div className="w-8 h-8 rounded-xl bg-emerald-400/15 border border-emerald-400/30 flex items-center justify-center flex-shrink-0">
                        <HeartHandshake className="w-4 h-4 text-emerald-300" />
                    </div>
                    <div>
                        <div className="text-[9px] uppercase tracking-[0.2em] text-emerald-200/80 flex items-center gap-1">
                            <Sparkles className="w-2.5 h-2.5" /> Buy One · Give One
                        </div>
                        <div className="font-mono text-sm font-semibold text-[#F6F2EB] tabular-nums">
                            {humanityCount.toLocaleString()} Garments
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
