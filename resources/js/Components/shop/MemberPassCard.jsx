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
                {/* Member pass */}
                <button
                    ref={plateRef}
                    type="button"
                    onClick={handleFlip}
                    className="relative w-full max-w-sm bg-ink rounded-3xl p-7 text-left cursor-pointer overflow-hidden"
                    aria-label="Flip member pass card"
                >
                    {!flipped ? (
                        <div className="relative z-10 flex flex-col items-start space-y-5">
                            <div className="w-full flex items-center justify-between">
                                <span className="font-mono text-xs text-sky">
                                    La Toya Jackson
                                </span>
                                <span className="font-mono text-xs px-2 py-0.5 rounded-sm border border-cobalt/40 text-sky">
                                    Tier {current.level}
                                </span>
                            </div>

                            <div className="w-full py-5 border-y border-cobalt/22 flex items-center gap-4">
                                <div className="w-12 h-12 rounded-sm border border-cobalt/55 bg-ink flex items-center justify-center shrink-0">
                                    <span className="font-serif text-2xl text-sky">{initial}</span>
                                </div>
                                <div className="min-w-0">
                                    <div className="font-serif text-lg text-white truncate">
                                        {user?.name}
                                    </div>
                                    <div className="text-xs text-white/75">
                                        {current.name} Member
                                    </div>
                                </div>
                            </div>

                            <div className="w-full flex items-center justify-between text-xs font-mono">
                                <span className="text-sky tabular-nums">
                                    {points.toLocaleString()} points
                                </span>
                                <span className="inline-flex items-center gap-1 text-white/75">
                                    <RotateCw className="w-3 h-3" /> Tap to flip
                                </span>
                            </div>
                        </div>
                    ) : (
                        <div className="relative z-10 flex flex-col items-center text-center space-y-4 py-1">
                            <span className="font-mono text-xs text-sky">
                                Member Pass
                            </span>

                            <div className="w-full space-y-3 py-2">
                                <div>
                                    <Mail className="w-4 h-4 text-sky mx-auto mb-1" />
                                    <div className="text-xs text-white/75">Email</div>
                                    <div className="font-mono text-xs text-white break-all">{user?.email}</div>
                                </div>

                                <div>
                                    <Star className="w-4 h-4 text-sky mx-auto mb-1" />
                                    <div className="text-xs text-white/75">Member Tier · Level {current.level}</div>
                                    <div className="font-serif text-lg text-sky">{current.name}</div>
                                </div>
                            </div>

                            <div className="w-full pt-3 border-t border-white/15 flex items-center justify-between text-xs font-mono text-white/75">
                                <span>{points.toLocaleString()} points</span>
                                <span className="text-white">
                                    {loyalty?.free_delivery ? 'Free delivery' : 'Standard delivery'}
                                </span>
                            </div>
                        </div>
                    )}
                </button>

                {/* Points & Tier Quick Summary */}
                <div className="w-full max-w-sm p-5 space-y-2.5 bg-white">
                    <div className="flex items-center justify-between text-xs font-mono ">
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

                    <div className="h-1.5 rounded-sm bg-ink/12 overflow-hidden">
                        <div
                            className="h-full rounded-sm bg-cobalt transition-all duration-700"
                            style={{ width: `${loyalty?.progress_pct ?? 10}%` }}
                        />
                    </div>

                    <p className="text-xs ltj-muted">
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
                            className={`p-4 border transition ${
                                tier.is_current
                                    ? 'ltj-glass-prestige border-cobalt '
                                    : tier.unlocked
                                      ? 'ltj-glass-panel border-ink/20'
                                      : 'ltj-glass-well border-transparent'
                            }`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                    {tier.unlocked ? (
                                        <CheckCircle2 className="w-4 h-4 text-cobalt" />
                                    ) : (
                                        <Lock className="w-4 h-4 ltj-muted" />
                                    )}
                                    <span className="font-serif text-base ltj-ink">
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
                        <ShieldCheck className="w-3.5 h-3.5" /> Close
                    </GlassButton>
                </div>
            </GlassModal>
        </>
    );
}
