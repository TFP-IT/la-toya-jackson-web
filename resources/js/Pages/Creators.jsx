import { Head, router, usePage } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import { Award, Palette, Sparkles, ThumbsUp } from 'lucide-react';

export default function Creators({ designs = [] }) {
    const { auth } = usePage().props;
    const isAuthed = Boolean(auth?.user);

    const vote = (designId) => {
        if (!isAuthed) {
            router.visit('/login');
            return;
        }
        router.post(`/creators/${designId}/vote`, {}, { preserveScroll: true });
    };

    return (
        <AppLayout>
            <Head title="LTJ Creators & Voting" />

            <div className="max-w-7xl mx-auto px-6 py-16">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                    <div>
                        <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-[#C8A96E] flex items-center gap-2">
                            <Sparkles className="w-3.5 h-3.5" /> Your Creativity. Your Reward.
                        </span>
                        <h1 className="mt-2 font-serif text-4xl md:text-5xl text-[#F6F2EB]">LTJ Creators Gallery</h1>
                        <p className="mt-2 text-sm text-white/60 max-w-2xl leading-relaxed">
                            Vote on upcoming Every 45 community designs. Approved designs earn <strong className="text-[#DFC38D]">2,500 LTJ Points</strong>; production designs earn <strong className="text-[#DFC38D]">10,000 LTJ Points</strong> plus royalty eligibility.
                        </p>
                    </div>
                    <GlassButton href="/studio" variant="gold">
                        <Palette className="w-4 h-4" /> Submit Design
                    </GlassButton>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {designs.map((design) => (
                        <GlassCard key={design.id} tilt interactive className="p-6 flex flex-col justify-between">
                            <div>
                                <div className="flex items-center justify-between text-xs mb-3">
                                    <span className="font-mono text-[#DFC38D]">{design.design_code}</span>
                                    <span className="uppercase tracking-wider text-[10px] px-2.5 py-0.5 rounded-full ltj-glass-well text-white/80">
                                        {design.status.replaceAll('_', ' ')}
                                    </span>
                                </div>
                                <h2 className="font-serif text-xl text-[#F6F2EB]">
                                    {design.title || design.base_product?.name}
                                </h2>
                                <p className="text-xs text-white/50 mt-1">
                                    by {design.user?.name} ({design.user?.membership_tier}) · {design.base_product?.sku}
                                </p>

                                {design.customization_payload && (
                                    <div className="mt-4 flex flex-wrap gap-1.5">
                                        {Object.entries(design.customization_payload).map(([k, v]) => (
                                            <span
                                                key={k}
                                                className="font-mono text-[10px] px-2.5 py-1 rounded-lg ltj-glass-well text-white/75"
                                            >
                                                {k.replaceAll('_', ' ')}: {String(v)}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
                                <span className="font-mono text-sm font-semibold text-[#DFC38D] flex items-center gap-1.5">
                                    <Award className="w-4 h-4" /> {design.votes_count} votes
                                </span>
                                <GlassButton
                                    type="button"
                                    variant={design.has_voted ? 'emerald' : 'glass'}
                                    size="sm"
                                    disabled={design.has_voted}
                                    onClick={() => vote(design.id)}
                                >
                                    <ThumbsUp className="w-3.5 h-3.5" />
                                    {design.has_voted ? 'Voted' : 'Vote'}
                                </GlassButton>
                            </div>
                        </GlassCard>
                    ))}
                </div>
            </div>
        </AppLayout>
    );
}
