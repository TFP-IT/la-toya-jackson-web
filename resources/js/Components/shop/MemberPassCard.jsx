import { Award, CheckCircle2, Lock, Mail, RotateCw, ShieldCheck, Star } from 'lucide-react';
import { useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '@/lib/gsapSetup';
import GlassButton from '@/Components/ui/GlassButton';
import GlassModal from '@/Components/ui/GlassModal';

export default function MemberPassCard({ user, loyalty }) {
    const [flipped, setFlipped] = useState(false);
    const [roadmapOpen, setRoadmapOpen] = useState(false);
    const plateRef = useRef(null);

    const current = loyalty?.current || { name: 'Front Row', level: 1, perk: 'A new daily reward on the home screen' };
    const next = loyalty?.next;
    const points = Number(loyalty?.points ?? user?.points_balance ?? 0);
    const initial = (user?.name || 'L').trim().charAt(0).toUpperCase();

    const handleFlip = () => {
        const el = plateRef.current;
        if (!el || prefersReducedMotion()) {
            setFlipped((f) => !f);
            return;
        }

        gsap.to(el, {
            scaleX: 0.04,
            duration: 0.16,
            ease: 'power2.in',
            onComplete: () => {
                setFlipped((f) => !f);
                gsap.to(el, {
                    scaleX: 1,
                    duration: 0.22,
                    ease: 'power2.out',
                });
            },
        });
    };

    return (
        <>
            <div className="flex flex-col items-center">
                {/* Crimson & Gold Lanyard Clasp */}
                <div className="flex flex-col items-center" aria-hidden="true">
                    <div className="w-1.5 h-4 rounded-t-full bg-gradient-to-b from-[#C40A20] to-[#E7C888]" />
                    <div className="w-8 h-3 rounded-full border-2 border-[#E7C888]/85 bg-[#2A240E]" />
                </div>

                {/* Iridescent Holographic Member Pass */}
                <button
                    ref={plateRef}
                    type="button"
                    onClick={handleFlip}
                    className="relative w-full max-w-xs rounded-3xl border border-[#E7C888]/65 p-6 text-left shadow-[0_20px_48px_rgba(46,34,26,0.34)] cursor-pointer transition-shadow hover:shadow-[0_24px_56px_rgba(213,170,82,0.32)] overflow-hidden"
                    style={{
                        background: flipped
                            ? 'linear-gradient(155deg, rgba(20,17,12,0.98), rgba(9,9,13,0.98))'
                            : 'linear-gradient(145deg, #F6EFE6 0%, #F7DFC4 46%, #E8C794 100%)',
                    }}
                    aria-label="Flip member pass card"
                >
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-45"
                        style={{
                            background:
                                'radial-gradient(240px 140px at 20% 0%, rgba(255,255,255,0.45), transparent 65%)',
                        }}
                    />

                    {!flipped ? (
                        <div className="relative z-10 flex flex-col items-center text-center space-y-4">
                            <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#141210] font-semibold">
                                La Toya Jackson
                            </span>

                            <div className="w-full py-5 rounded-2xl border border-white/60 bg-gradient-to-br from-white/85 via-[#F9DEE4]/80 to-[#DFDDFB]/80 shadow-inner flex items-center justify-center">
                                <span className="font-serif text-5xl font-bold text-[#141210]">{initial}</span>
                            </div>

                            <div className="font-mono text-base font-bold uppercase tracking-[0.2em] text-[#141210]">
                                {user?.name}
                            </div>

                            <div className="w-full pt-3 border-t border-black/15 flex items-center justify-between text-[11px] font-mono">
                                <span className="uppercase tracking-[0.18em] text-[#8E6727] font-bold">
                                    {current.name}
                                </span>
                                <span className="inline-flex items-center gap-1 text-[#141210]/75">
                                    <RotateCw className="w-3 h-3" /> Tap to flip
                                </span>
                            </div>
                        </div>
                    ) : (
                        <div className="relative z-10 flex flex-col items-center text-center space-y-4 py-1">
                            <span className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#E7C888]">
                                Member Pass
                            </span>

                            <div className="w-full space-y-3 py-2">
                                <div>
                                    <Mail className="w-4 h-4 text-[#E7C888] mx-auto mb-1" />
                                    <div className="text-[11px] text-[#B4ADA2]">Email</div>
                                    <div className="font-mono text-xs text-[#F5EFE6] break-all">{user?.email}</div>
                                </div>

                                <div>
                                    <Star className="w-4 h-4 text-[#E7C888] mx-auto mb-1" />
                                    <div className="text-[11px] text-[#B4ADA2]">Member Tier · Level {current.level}</div>
                                    <div className="font-serif text-lg uppercase text-[#F4DCA7]">{current.name}</div>
                                </div>
                            </div>

                            <div className="w-full pt-3 border-t border-white/15 flex items-center justify-between text-[10px] font-mono text-[#B4ADA2]">
                                <span>{points.toLocaleString()} PTS</span>
                                <span className="text-emerald-300">
                                    {loyalty?.free_delivery ? 'FREE DELIVERY' : 'STANDARD DELIVERY'}
                                </span>
                            </div>
                        </div>
                    )}
                </button>

                {/* Points & Tier Quick Summary */}
                <div className="w-full max-w-xs mt-4 rounded-2xl p-4 space-y-2.5 bg-[#383115] border border-[#E7C888]/48 shadow-[0_0_20px_rgba(213,170,82,0.16)]">
                    <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em]">
                        <span className="text-[#E7C888]">Tier {current.level} · {current.name}</span>
                        <button
                            type="button"
                            onClick={() => setRoadmapOpen(true)}
                            className="text-[#F5EFE6] hover:text-[#E7C888] underline cursor-pointer"
                        >
                            All tiers
                        </button>
                    </div>

                    <div className="flex items-baseline justify-between">
                        <span className="font-serif text-3xl text-[#F5EFE6]">{points.toLocaleString()}</span>
                        <span className="font-mono text-xs text-[#B4ADA2]">points</span>
                    </div>

                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-[#A87E37] via-[#F4DCA7] to-[#E7C888] transition-all duration-700"
                            style={{ width: `${loyalty?.progress_pct ?? 10}%` }}
                        />
                    </div>

                    <p className="text-[11px] text-[#B4ADA2]">
                        {next
                            ? `${Number(loyalty.points_to_next).toLocaleString()} more points to ${next.name}`
                            : 'Maximum Icon status unlocked'}
                    </p>
                </div>
            </div>

            <GlassModal
                open={roadmapOpen}
                onClose={() => setRoadmapOpen(false)}
                badge="Member Tiers"
                badgeIcon={Award}
                badgeTone="bronze"
                title="Points & Tiers Roadmap"
                subtitle={`${points.toLocaleString()} points · Current: ${current.name}`}
                maxWidth="max-w-lg"
            >
                <div className="mt-5 space-y-3">
                    {(loyalty?.roadmap || []).map((tier) => (
                        <div
                            key={tier.key}
                            className={`rounded-2xl p-4 border transition ${
                                tier.is_current
                                    ? 'ltj-glass-prestige border-[#E7C888] shadow-[0_0_24px_rgba(231,200,136,0.18)]'
                                    : tier.unlocked
                                      ? 'ltj-glass-panel border-emerald-400/35'
                                      : 'ltj-glass-well border-white/10 opacity-85'
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    {tier.unlocked ? (
                                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                    ) : (
                                        <Lock className="w-4 h-4 ltj-muted" />
                                    )}
                                    <span className="font-serif text-base uppercase tracking-wide ltj-ink">
                                        {tier.name}
                                    </span>
                                </div>
                                <span className="font-mono text-xs ltj-gold-ink">
                                    {tier.is_current ? 'You are here' : `${tier.min_points.toLocaleString()} pts`}
                                </span>
                            </div>
                            <p className="text-xs ltj-muted mt-1.5">{tier.perk}</p>
                        </div>
                    ))}
                </div>

                <div className="mt-5 pt-4 border-t ltj-divider flex justify-end">
                    <GlassButton type="button" variant="primary" size="sm" onClick={() => setRoadmapOpen(false)}>
                        <ShieldCheck className="w-3.5 h-3.5" /> Close Roadmap
                    </GlassButton>
                </div>
            </GlassModal>
        </>
    );
}
