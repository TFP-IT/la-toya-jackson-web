import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, Check, ThumbsUp } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import AnimatedCounter from '@/Components/ui/AnimatedCounter';

export default function Creators({ designs = [], podium = [] }) {
    const { auth } = usePage().props;
    const isAuthed = Boolean(auth?.user);

    const vote = (designId) => {
        if (!isAuthed) {
            router.visit('/login');
            return;
        }
        router.post(`/creators/${designId}/vote`, {}, { preserveScroll: true });
    };

    const orderedPodium =
        podium.length === 3 ? [podium[1], podium[0], podium[2]] : podium;

    return (
        <AppLayout>
            <Head title="Creator Gallery & Voting" />

            <div className="max-w-7xl mx-auto px-6 py-12 md:py-16 space-y-16">
                {/* Editorial Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#383115]/15 pb-6">
                    <div>
                        <span className="text-[11px] uppercase tracking-[0.2em] ltj-gold-ink font-medium">
                            Community Curation
                        </span>
                        <h1 className="mt-1.5 font-serif text-4xl md:text-5xl font-normal ltj-ink">
                            Creator Gallery
                        </h1>
                        <p className="mt-2 text-sm ltj-muted max-w-2xl leading-relaxed">
                            Vote on upcoming 45-day community concepts. Selected designs earn{' '}
                            <strong className="ltj-ink font-medium">2,500 points</strong>; production runs earn{' '}
                            <strong className="ltj-ink font-medium">10,000 points</strong> plus royalty eligibility.
                        </p>
                    </div>

                    <Link
                        href="/studio"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-[#383115] text-[#FAF5E4] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#4F451D] transition shrink-0 whitespace-nowrap"
                    >
                        Submit Design <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                </div>

                {/* Leading Concepts Podium */}
                {orderedPodium.length > 0 && (
                    <section id="podium" className="space-y-7">
                        <div className="flex items-baseline justify-between border-b border-[#383115]/15 pb-3">
                            <h2 className="font-serif text-2xl sm:text-3xl ltj-ink">Leading Concepts</h2>
                            <span className="text-xs ltj-muted">Top voted seasonal submissions</span>
                        </div>

                        <div className="grid md:grid-cols-3 gap-7 items-end">
                            {orderedPodium.map((leader) => {
                                const isFirst = leader.rank === 1;
                                const thumb = leader.base_product?.thumbnail_url || leader.base_product?.image_url || null;
                                return (
                                    <div
                                        key={leader.id}
                                        className={`flex flex-col ${isFirst ? 'md:-translate-y-2' : ''}`}
                                    >
                                        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm bg-[#EFE6DC] border border-[#383115]/12">
                                            {thumb && (
                                                <img
                                                    src={thumb}
                                                    alt={leader.title || leader.base_product?.name}
                                                    loading="lazy"
                                                    className="w-full h-full object-cover object-center"
                                                />
                                            )}
                                            <span
                                                className={`absolute top-3 left-3 px-2.5 py-1 rounded-sm text-[10px] font-mono uppercase tracking-[0.16em] font-semibold ${
                                                    isFirst
                                                        ? 'bg-[#383115] text-[#F6E3A6]'
                                                        : 'bg-white/90 text-[#2C2611]'
                                                }`}
                                            >
                                                Rank 0{leader.rank}
                                            </span>
                                        </div>

                                        <div className="pt-3.5 flex items-start justify-between gap-4 border-b border-[#383115]/14 pb-4">
                                            <div className="min-w-0">
                                                <h3 className="font-serif text-xl ltj-ink truncate">
                                                    {leader.title || leader.base_product?.name}
                                                </h3>
                                                <div className="text-xs ltj-muted mt-0.5 truncate">
                                                    {leader.user?.name} · {leader.design_code}
                                                </div>
                                            </div>
                                            <span className="text-sm font-medium ltj-ink tabular-nums shrink-0">
                                                {Number(leader.votes_count || 0).toLocaleString()} votes
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}

                {/* Full Submissions Grid */}
                <section className="space-y-8">
                    <div className="flex items-baseline justify-between border-b border-[#383115]/15 pb-3">
                        <h2 className="font-serif text-2xl sm:text-3xl ltj-ink">All Submissions</h2>
                        <span className="text-xs ltj-muted tabular-nums">{designs.length} concepts</span>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12">
                        {designs.map((design) => {
                            const thumb = design.base_product?.thumbnail_url || design.base_product?.image_url || null;
                            const specs = design.customization_payload
                                ? Object.entries(design.customization_payload)
                                : [];

                            return (
                                <article key={design.id} className="group flex flex-col h-full">
                                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm bg-[#EFE6DC]">
                                        {thumb ? (
                                            <img
                                                src={thumb}
                                                alt={design.title || design.base_product?.name}
                                                loading="lazy"
                                                className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center font-serif text-lg ltj-muted">
                                                {design.design_code}
                                            </div>
                                        )}
                                    </div>

                                    <div className="pt-4 flex-1 flex flex-col justify-between gap-3">
                                        <div>
                                            <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.16em]">
                                                <span className="ltj-gold-ink font-medium">{design.design_code}</span>
                                                <span className="ltj-muted">
                                                    {design.status.replaceAll('_', ' ')}
                                                </span>
                                            </div>

                                            <h3 className="font-serif text-xl ltj-ink mt-1 truncate">
                                                {design.title || design.base_product?.name}
                                            </h3>

                                            <p className="text-xs ltj-muted mt-0.5 truncate">
                                                by {design.user?.name} ({design.user?.membership_tier})
                                            </p>

                                            {specs.length > 0 && (
                                                <p className="text-xs ltj-muted mt-2 line-clamp-2">
                                                    {specs
                                                        .map(([k, v]) => `${k.replaceAll('_', ' ')}: ${String(v)}`)
                                                        .join(' · ')}
                                                </p>
                                            )}
                                        </div>

                                        <div className="pt-3 border-t border-[#383115]/14 flex items-center justify-between gap-3">
                                            <span className="text-sm font-medium ltj-ink tabular-nums">
                                                <AnimatedCounter value={design.votes_count} /> votes
                                            </span>

                                            <button
                                                type="button"
                                                disabled={design.has_voted}
                                                onClick={() => vote(design.id)}
                                                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-sm text-[11px] uppercase tracking-[0.14em] font-medium transition whitespace-nowrap ${
                                                    design.has_voted
                                                        ? 'bg-emerald-800 text-white cursor-default'
                                                        : 'bg-[#383115] text-[#FAF5E4] hover:bg-[#4F451D] cursor-pointer'
                                                }`}
                                            >
                                                {design.has_voted ? (
                                                    <>
                                                        <Check className="w-3.5 h-3.5" /> Voted
                                                    </>
                                                ) : (
                                                    <>
                                                        <ThumbsUp className="w-3.5 h-3.5" /> Vote
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </section>
            </div>
        </AppLayout>
    );
}
