import { Head } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import AnimatedCounter from '@/Components/ui/AnimatedCounter';
import GlassCard from '@/Components/ui/GlassCard';
import MotionReveal from '@/Components/ui/MotionReveal';
import { CheckCircle2, Globe2, HeartHandshake, ShieldCheck } from 'lucide-react';

export default function HumanityWall({ totals = {}, territories = [], rules = [] }) {
    return (
        <AppLayout>
            <Head title="Humanity Ledger" />

            <div className="max-w-7xl mx-auto px-6 py-16">
                <div className="max-w-3xl mb-12">
                    <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#1E4D3B] flex items-center gap-2">
                        <HeartHandshake className="w-4 h-4" /> Buy One, Give One Ledger
                    </span>
                    <h1 className="mt-2 font-serif text-4xl md:text-5xl text-[#161618]">
                        Verified Order-Matched Giving
                    </h1>
                    <p className="mt-4 text-sm text-[#5E5B55] leading-relaxed">
                        Every eligible purchase funds a new, locally procured essential garment through audited regional partners. To protect beneficiary dignity and privacy, no photographs or personal beneficiary data are ever collected.
                    </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-14">
                    <MotionReveal delayMs={0}>
                        <GlassCard variant="emerald" tilt className="p-6 h-full">
                            <div className="font-mono text-[11px] uppercase tracking-wider text-[#1E4D3B]">
                                Total Impacts
                            </div>
                            <div className="mt-2 text-3xl font-serif text-[#161618]">
                                <AnimatedCounter value={totals.all || 0} />
                            </div>
                        </GlassCard>
                    </MotionReveal>
                    <MotionReveal delayMs={70}>
                        <GlassCard tilt className="p-6 h-full">
                            <div className="font-mono text-[11px] uppercase tracking-wider text-[#5E5B55]">
                                Verified
                            </div>
                            <div className="mt-2 text-3xl font-serif text-[#1E4D3B]">
                                <AnimatedCounter value={totals.verified || 0} />
                            </div>
                        </GlassCard>
                    </MotionReveal>
                    <MotionReveal delayMs={140}>
                        <GlassCard tilt className="p-6 h-full">
                            <div className="font-mono text-[11px] uppercase tracking-wider text-[#5E5B55]">
                                Distributed
                            </div>
                            <div className="mt-2 text-3xl font-serif text-[#161618]">
                                <AnimatedCounter value={totals.distributed || 0} />
                            </div>
                        </GlassCard>
                    </MotionReveal>
                    <MotionReveal delayMs={210}>
                        <GlassCard variant="prestige" tilt className="p-6 h-full">
                            <div className="font-mono text-[11px] uppercase tracking-wider text-[#72532B]">
                                Active Territories
                            </div>
                            <div className="mt-2 text-3xl font-serif text-[#161618]">
                                <AnimatedCounter value={totals.territories || 0} />
                            </div>
                        </GlassCard>
                    </MotionReveal>
                </div>

                <div className="mb-14">
                    <h2 className="font-serif text-2xl md:text-3xl text-[#161618] mb-6 flex items-center gap-2">
                        <Globe2 className="w-5 h-5 text-[#1E4D3B]" /> Regional Procurement Partners
                    </h2>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {territories.map((t, idx) => (
                            <MotionReveal key={t.id} delayMs={Math.min(idx * 60, 300)}>
                                <GlassCard tilt interactive className="p-6 h-full">
                                    <div className="flex items-center justify-between mb-3">
                                        <h3 className="font-serif text-xl text-[#161618]">{t.name}</h3>
                                        <span className="font-mono text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-950/[0.06] border border-emerald-800/20 text-[#1E4D3B]">
                                            {t.region}
                                        </span>
                                    </div>
                                    <div className="text-xs text-[#5E5B55] flex items-center justify-between pt-3 border-t border-[#161618]/10">
                                        <span>
                                            {t.impact_count} contributions ({t.verified_count} verified)
                                        </span>
                                        <span className="flex items-center gap-1 text-[#1E4D3B] font-mono">
                                            <CheckCircle2 className="w-3.5 h-3.5" /> {t.partner_count} partner
                                        </span>
                                    </div>
                                </GlassCard>
                            </MotionReveal>
                        ))}
                    </div>
                </div>

                <MotionReveal>
                    <GlassCard className="p-6 md:p-8">
                        <div className="flex items-center justify-between mb-5">
                            <h2 className="font-serif text-2xl text-[#161618] flex items-center gap-2">
                                <ShieldCheck className="w-5 h-5 text-[#8C6A3D]" /> Allocation Category Matrix
                            </h2>
                            <span className="font-mono text-[11px] uppercase tracking-wider text-[#5E5B55]">
                                Procurement Reference
                            </span>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="font-mono text-xs uppercase tracking-wider text-[#5E5B55] border-b border-[#161618]/10">
                                    <tr>
                                        <th className="py-3 pr-4">Customer Purchases</th>
                                        <th className="py-3 pr-4">Allocated Donation</th>
                                        <th className="py-3 text-right">Est. Unit Cost</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#161618]/[0.06]">
                                    {rules.map((rule) => (
                                        <tr key={rule.id} className="hover:bg-white/40 transition-colors">
                                            <td className="py-3.5 pr-4 font-medium text-[#161618]">
                                                {rule.purchased_category}
                                            </td>
                                            <td className="py-3.5 pr-4 text-[#5E5B55]">{rule.donated_item_category}</td>
                                            <td className="py-3.5 text-right text-[#72532B] font-mono text-xs">
                                                ${Number(rule.estimated_cost_min).toFixed(0)}–$
                                                {Number(rule.estimated_cost_max).toFixed(0)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </GlassCard>
                </MotionReveal>
            </div>
        </AppLayout>
    );
}
