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
                {/* Editorial Antique Olive-Bronze Member Pass */}
                <button
                    ref={plateRef}
                    type="button"
                    onClick={handleFlip}
                    className="relative w-full max-w-xs rounded-sm border border-[#E7C888]/45 p-6 text-left shadow-[0_18px_38px_-14px_rgba(42,36,14,0.28)] cursor-pointer overflow-hidden"
                    style={{
                        background: flipped
                            ? 'linear-gradient(155deg, #2A240E 0%, #383115 100%)'
                            : 'linear-gradient(155deg, #383115 0%, #4F451D 55%, #383115 100%)',
                    }}
                    aria-label="Flip member pass card"
                >
                    {!flipped ? (
                        <div className="relative z-10 flex flex-col items-start space-y-5">
                            <div className="w-full flex items-center justify-between">
                                <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#F6E3A6]">
                                    La Toya FAST
                                </span>
                                <span className="font-mono text-[9px] uppercase tracking-[0.18em] px-2 py-0.5 rounded-sm border border-[#E7C888]/40 text-[#E7C888]">
                                    Tier {current.level}
                                </span>
                            </div>

                            <div className="w-full py-5 border-y border-[#E7C888]/22 flex items-center gap-4">
                                <div className="w-12 h-12 rounded-sm border border-[#E7C888]/55 bg-[#2A240E] flex items-center justify-center shrink-0">
                                    <span className="font-serif text-2xl text-[#F6E3A6]">{initial}</span>
                                </div>
                                <div className="min-w-0">
                                    <div className="font-serif text-lg text-[#FAF5E4] truncate">
                                        {user?.name}
                                    </div>
                                    <div className="text-[10px] uppercase tracking-[0.2em] text-[#D5CCA8]">
                                        {current.name} Member
                                    </div>
                                </div>
                            </div>

                            <div className="w-full flex items-center justify-between text-[11px] font-mono">
                                <span className="text-[#F6E3A6] tabular-nums">
                                    {points.toLocaleString()} PTS
                                </span>
                                <span className="inline-flex items-center gap-1 text-[#D5CCA8]">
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
                <div className="w-full max-w-xs mt-3 rounded-sm p-4 space-y-2.5 bg-white/88 border border-[#383115]/14">
                    <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.18em]">
                        <span className="ltj-gold-ink font-semibold">Tier {current.level} · {current.name}</span>
                        <button
                            type="button"
                            onClick={() => setRoadmapOpen(true)}
                            className="ltj-ink hover:ltj-gold-ink underline cursor-pointer"
                        >
                            All tiers
                        </button>
                    </div>

                    <div className="flex items-baseline justify-between">
                        <span className="font-serif text-3xl ltj-ink tabular-nums">{points.toLocaleString()}</span>
                        <span className="font-mono text-xs ltj-muted">points</span>
                    </div>

                    <div className="h-1.5 rounded-sm bg-[#383115]/12 overflow-hidden">
                        <div
                            className="h-full rounded-sm bg-gradient-to-r from-[#383115] via-[#C99838] to-[#E7C888] transition-all duration-700"
                            style={{ width: `${loyalty?.progress_pct ?? 10}%` }}
                        />
                    </div>

                    <p className="text-[11px] ltj-muted">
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
