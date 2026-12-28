import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import AnimatedCounter from '@/Components/ui/AnimatedCounter';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import MotionReveal from '@/Components/ui/MotionReveal';
import { Award, Palette, ThumbsUp } from 'lucide-react';

export default function Creators({ designs = [] }) {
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

    return (
        <AppLayout>
            <Head title="Creator Gallery & Voting" />

            <div className="max-w-7xl mx-auto px-6 py-16">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                    <div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#72532B]">
                            Community Curation
                        </span>
                        <h1 className="mt-2 font-serif text-4xl md:text-5xl text-[#161618]">Creator Gallery</h1>
                        <p className="mt-2 text-sm text-[#5E5B55] max-w-2xl leading-relaxed">
                            Vote on upcoming 45-day community designs. Selected concepts earn <strong className="text-[#161618]">2,500 LTJ Points</strong>; production runs earn <strong className="text-[#161618]">10,000 LTJ Points</strong> plus royalty eligibility.
                        </p>
                    </div>
                    <GlassButton href="/studio" variant="primary">
                        <Palette className="w-4 h-4" /> Submit Design
                    </GlassButton>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {designs.map((design, idx) => (
                        <MotionReveal key={design.id} delayMs={Math.min(idx * 65, 330)} className="h-full">
                            <GlassCard tilt interactive className="p-6 h-full flex flex-col justify-between">
                                <div>
                                    <div className="flex items-center justify-between text-xs mb-3">
                                        <span className="font-mono text-[#72532B]">{design.design_code}</span>
                                        <span className="uppercase tracking-wider text-[10px] px-2.5 py-0.5 rounded-full ltj-glass-well text-[#5E5B55]">
                                            {design.status.replaceAll('_', ' ')}
                                        </span>
                                    </div>
                                    <h2 className="font-serif text-xl text-[#161618]">
                                        {design.title || design.base_product?.name}
                                    </h2>
                                    <p className="text-xs text-[#5E5B55] mt-1">
                                        by {design.user?.name} ({design.user?.membership_tier}) · {design.base_product?.sku}
                                    </p>

                                    {design.customization_payload && (
                                        <div className="mt-4 flex flex-wrap gap-1.5">
                                            {Object.entries(design.customization_payload).map(([k, v]) => (
                                                <span
                                                    key={k}
                                                    className="font-mono text-[10px] px-2.5 py-1 rounded-lg ltj-glass-well text-[#161618]"
                                                >
                                                    {k.replaceAll('_', ' ')}: {String(v)}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="mt-6 pt-4 border-t border-[#161618]/10 flex items-center justify-between">
                                    <span className="font-mono text-sm font-semibold text-[#161618] flex items-center gap-1.5">
                                        <Award className="w-4 h-4 text-[#8C6A3D]" />{' '}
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
