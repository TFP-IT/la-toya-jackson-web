import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import AnimatedCounter from '@/Components/ui/AnimatedCounter';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import MotionReveal from '@/Components/ui/MotionReveal';
import { Award, Crown, Palette, ThumbsUp, Trophy } from 'lucide-react';

export default function Creators({ designs = [], podium = [] }) {
    const { auth } = usePage().props;
    const isAuthed = Boolean(auth?.user);
    const [bouncedId, setBouncedId] = useState(null);

    const vote = (designId) => {
        if (!isAuthed) {
            router.visit('/login');
            return;
        }
        setBouncedId(designId);
        setTimeout(() => setBouncedId(null), 500);
        router.post(`/creators/${designId}/vote`, {}, { preserveScroll: true });
    };

    const orderedPodium =
        podium.length === 3 ? [podium[1], podium[0], podium[2]] : podium;

    return (
        <AppLayout>
            <Head title="Creator Gallery & Voting" />

            <div className="max-w-7xl mx-auto px-6 py-16 space-y-14">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#E7C888]">
                            Community Curation
                        </span>
                        <h1 className="mt-2 font-serif text-4xl md:text-5xl text-[#F5EFE6]">Creator Gallery</h1>
                        <p className="mt-2 text-sm text-[#B4ADA2] max-w-2xl leading-relaxed">
                            Vote on upcoming 45-day community designs. Selected concepts earn <strong className="text-[#F5EFE6]">2,500 LTJ Points</strong>; production runs earn <strong className="text-[#F5EFE6]">10,000 LTJ Points</strong> plus royalty eligibility.
                        </p>
                    </div>
                    <GlassButton href="/studio" variant="primary">
                        <Palette className="w-4 h-4" /> Submit Design
                    </GlassButton>
                </div>

                {/* Competition Leaderboard Podium (1 · 2 · 3) */}
                {orderedPodium.length > 0 && (
                    <section id="podium" className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#E7C888] flex items-center gap-1.5">
                                <Trophy className="w-3.5 h-3.5" /> Competition Podium
                            </span>
                            <span className="font-mono text-[10px] text-[#B4ADA2]">Top voted seasonal leaders</span>
                        </div>

                        <div className="grid md:grid-cols-3 gap-5 items-end">
                            {orderedPodium.map((leader) => {
                                const isFirst = leader.rank === 1;
                                return (
                                    <GlassCard
                                        key={leader.id}
                                        variant={isFirst ? 'prestige' : 'elevated'}
                                        tilt
                                        className={`p-6 border ${
                                            isFirst ? 'border-[#E7C888] md:pb-8' : 'border-white/15'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between mb-3">
                                            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#E7C888]">
                                                {isFirst && <Crown className="w-4 h-4" />} Rank #{leader.rank}
                                            </span>
                                            <span className="font-mono text-xs text-[#F5EFE6]">
                                                {Number(leader.votes_count || 0).toLocaleString()} votes
                                            </span>
                                        </div>
                                        <div className="font-serif text-xl text-[#F5EFE6]">
                                            {leader.title || leader.base_product?.name}
                                        </div>
                                        <div className="text-xs text-[#B4ADA2] mt-1">
                                            {leader.user?.name} · {leader.design_code}
                                        </div>
                                    </GlassCard>
                                );
                            })}
                        </div>
                    </section>
                )}

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {designs.map((design, idx) => (
                        <MotionReveal key={design.id} delayMs={Math.min(idx * 65, 330)} className="h-full">
                            <GlassCard tilt interactive className="p-6 h-full flex flex-col justify-between">
                                <div>
                                    <div className="flex items-center justify-between text-xs mb-3">
                                        <span className="font-mono text-[#E7C888]">{design.design_code}</span>
                                        <span className="uppercase tracking-wider text-[10px] px-2.5 py-0.5 rounded-full ltj-glass-well text-[#B4ADA2]">
                                            {design.status.replaceAll('_', ' ')}
                                        </span>
                                    </div>
                                    <h2 className="font-serif text-xl text-[#F5EFE6]">
                                        {design.title || design.base_product?.name}
                                    </h2>
                                    <p className="text-xs text-[#B4ADA2] mt-1">
                                        by {design.user?.name} ({design.user?.membership_tier}) · {design.base_product?.sku}
                                    </p>

                                    {design.customization_payload && (
                                        <div className="mt-4 flex flex-wrap gap-1.5">
                                            {Object.entries(design.customization_payload).map(([k, v]) => (
                                                <span
                                                    key={k}
                                                    className="font-mono text-[10px] px-2.5 py-1 rounded-lg ltj-glass-well text-[#F5EFE6]"
                                                >
                                                    {k.replaceAll('_', ' ')}: {String(v)}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                                    <span className="font-mono text-sm font-semibold text-[#F5EFE6] flex items-center gap-1.5">
                                        <Award className="w-4 h-4 text-[#E7C888]" />{' '}
                                        <AnimatedCounter value={design.votes_count} /> votes
                                    </span>
                                    <GlassButton
                                        type="button"
                                        variant={design.has_voted ? 'emerald' : 'glass'}
                                        size="sm"
                                        disabled={design.has_voted}
                                        onClick={() => vote(design.id)}
                                    >
                                        <ThumbsUp
                                            className={`w-3.5 h-3.5 ${
                                                bouncedId === design.id ? 'ltj-badge-pop' : ''
                                            }`}
                                        />
                                        {design.has_voted ? 'Voted' : 'Vote'}
                                    </GlassButton>
                                </div>
                            </GlassCard>
                        </MotionReveal>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
