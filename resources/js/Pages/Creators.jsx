import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, Check, ThumbsUp } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import EditorialProductCard from '@/Components/home/EditorialProductCard';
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
                                return (
                                    <div key={leader.id} className={isFirst ? 'md:-translate-y-2' : ''}>
                                        <EditorialProductCard
                                            product={leader.base_product}
                                            href={null}
                                            topLeftBadge={`Rank 0${leader.rank}`}
                                            title={leader.title || leader.base_product?.name}
                                            description={`${leader.user?.name || 'LTJ Creator'} · ${leader.design_code}`}
                                            rating={null}
                                            priceLabel={`${Number(leader.votes_count || 0).toLocaleString()} votes`}
                                        />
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
                            const specs = design.customization_payload
                                ? Object.entries(design.customization_payload)
                                      .map(([k, v]) => `${k.replaceAll('_', ' ')}: ${String(v)}`)
                                      .join(' · ')
                                : '';

                            return (
                                <EditorialProductCard
                                    key={design.id}
                                    product={design.base_product}
                                    href={null}
                                    topLeftBadge={`${design.design_code} · ${design.status.replaceAll('_', ' ')}`}
                                    title={design.title || design.base_product?.name}
                                    rating={null}
                                    description={`by ${design.user?.name} (${design.user?.membership_tier})${specs ? ` — ${specs}` : ''}`}
                                    priceLabel={
                                        <span>
                                            <AnimatedCounter value={design.votes_count} /> votes
                                        </span>
                                    }
                                    actionSlot={
                                        <button
                                            type="button"
                                            disabled={design.has_voted}
                                            onClick={() => vote(design.id)}
                                            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-sm text-[11px] uppercase tracking-[0.14em] font-semibold transition whitespace-nowrap ${
                                                design.has_voted
                                                    ? 'bg-emerald-700 text-white cursor-default'
                                                    : 'bg-[#F6E3A6] text-[#2C2611] hover:bg-white cursor-pointer'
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
                                    }
                                />
                            );
                        })}
                    </div>
                </section>
            </div>
        </AppLayout>
    );
}
