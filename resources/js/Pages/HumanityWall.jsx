import { Head } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import AnimatedCounter from '@/Components/ui/AnimatedCounter';

export default function HumanityWall({ totals = {}, territories = [], rules = [] }) {
    return (
        <AppLayout>
            <Head title="Humanity Ledger" />

            <div className="max-w-7xl mx-auto px-6 py-12 md:py-16 space-y-16">
                {/* Editorial Header */}
                <div className="border-b border-[#383115]/15 pb-8 max-w-3xl">
                    <span className="text-[11px] uppercase tracking-[0.2em] text-emerald-800 font-medium">
                        Buy One, Give One Ledger
                    </span>
                    <h1 className="mt-1.5 font-serif text-4xl md:text-5xl font-normal ltj-ink">
                        Verified Order-Matched Giving
                    </h1>
                    <p className="mt-3 text-sm ltj-muted leading-relaxed">
                        Every eligible purchase funds a new, locally procured essential garment through audited regional partners. To protect beneficiary dignity and privacy, no photographs or personal beneficiary data are ever collected.
                    </p>
                </div>

                {/* Quiet Hairline Key Metrics Row */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 border-b border-[#383115]/15 pb-12">
                    <div>
                        <div className="text-[10px] uppercase tracking-[0.18em] ltj-muted">Total Impacts</div>
                        <div className="mt-2 font-serif text-4xl ltj-ink tabular-nums">
                            <AnimatedCounter value={totals.all || 0} />
                        </div>
                    </div>
                    <div>
                        <div className="text-[10px] uppercase tracking-[0.18em] text-emerald-800 font-medium">
                            Verified
                        </div>
                        <div className="mt-2 font-serif text-4xl text-emerald-800 tabular-nums">
                            <AnimatedCounter value={totals.verified || 0} />
                        </div>
                    </div>
                    <div>
                        <div className="text-[10px] uppercase tracking-[0.18em] ltj-muted">Distributed</div>
                        <div className="mt-2 font-serif text-4xl ltj-ink tabular-nums">
                            <AnimatedCounter value={totals.distributed || 0} />
                        </div>
                    </div>
                    <div>
                        <div className="text-[10px] uppercase tracking-[0.18em] ltj-gold-ink font-medium">
                            Active Territories
                        </div>
                        <div className="mt-2 font-serif text-4xl ltj-ink tabular-nums">
                            <AnimatedCounter value={totals.territories || 0} />
                        </div>
                    </div>
                </div>

                {/* Regional Procurement Partners */}
                <section className="space-y-7">
                    <div className="flex items-baseline justify-between border-b border-[#383115]/15 pb-3">
                        <h2 className="font-serif text-2xl sm:text-3xl ltj-ink">Regional Procurement Partners</h2>
                        <span className="text-xs ltj-muted tabular-nums">{territories.length} territories</span>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8">
                        {territories.map((t) => (
                            <div key={t.id} className="pb-6 border-b border-[#383115]/14 space-y-2.5">
                                <div className="flex items-baseline justify-between gap-2">
                                    <h3 className="font-serif text-2xl ltj-ink">{t.name}</h3>
                                    <span className="text-[10px] uppercase tracking-[0.16em] ltj-gold-ink font-medium shrink-0">
                                        {t.region}
                                    </span>
                                </div>
                                <div className="text-xs ltj-muted flex items-center justify-between gap-2">
                                    <span className="tabular-nums">
                                        {t.impact_count} contributions ({t.verified_count} verified)
                                    </span>
                                    <span className="inline-flex items-center gap-1 text-emerald-800 font-medium shrink-0">
                                        <CheckCircle2 className="w-3.5 h-3.5" /> {t.partner_count} partner
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Allocation Category Matrix Ledger Table */}
                <section className="space-y-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#383115]/15 pb-3">
                        <h2 className="font-serif text-2xl sm:text-3xl ltj-ink">Allocation Category Matrix</h2>
                        <span className="text-[11px] uppercase tracking-[0.16em] ltj-muted">
                            Procurement Reference
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="text-[10px] uppercase tracking-[0.18em] ltj-muted border-b border-[#383115]/15">
                                <tr>
                                    <th className="py-3.5 pr-6 font-medium">Customer Purchases</th>
                                    <th className="py-3.5 pr-6 font-medium">Allocated Donation</th>
                                    <th className="py-3.5 text-right font-medium">Est. Unit Cost</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#383115]/12">
                                {rules.map((rule) => (
                                    <tr key={rule.id} className="hover:bg-[#383115]/[0.025] transition-colors">
                                        <td className="py-4 pr-6 font-medium ltj-ink">
                                            {rule.purchased_category}
                                        </td>
                                        <td className="py-4 pr-6 ltj-muted">{rule.donated_item_category}</td>
                                        <td className="py-4 text-right font-mono text-xs ltj-ink tabular-nums">
                                            ${Number(rule.estimated_cost_min).toFixed(0)}–$
                                            {Number(rule.estimated_cost_max).toFixed(0)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </div>
        </AppLayout>
    );
}
