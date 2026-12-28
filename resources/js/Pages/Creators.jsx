import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, Check, ThumbsUp } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import EditorialProductCard from '@/Components/home/EditorialProductCard';
import { AnimatedCounter, EditorialPageHeader, EditorialSectionHeader } from '@/Components/ui';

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
                <EditorialPageHeader
                    eyebrow="Community Curation"
                    title="Creator Gallery"
                    subtitle="Vote on upcoming 45-day community concepts. Selected designs earn 2,500 points; production runs earn 10,000 points plus royalty eligibility."
                    actions={
                        <Link
                            href="/studio"
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-[#383115] text-[#FAF5E4] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#4F451D] transition shrink-0 whitespace-nowrap"
                        >
                            Submit Design <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    }
                    className="mb-0"
                />

                {/* Leading Concepts Podium */}
                {orderedPodium.length > 0 && (
                    <section id="podium" className="space-y-7">
                        <EditorialSectionHeader
                            title="Leading Concepts"
                            meta="Top voted seasonal submissions"
                        />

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
                    <EditorialSectionHeader
                        title="All Submissions"
                        meta={`${designs.length} concepts`}
                    />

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
