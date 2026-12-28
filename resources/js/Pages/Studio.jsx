import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import { Lock, Palette, Send, Sparkles, ThumbsUp } from 'lucide-react';

export default function Studio({ products = [], recentDesigns = [] }) {
    const { auth } = usePage().props;
    const [selectedId, setSelectedId] = useState(products[0]?.id ?? null);
    const selectedProduct = products.find((p) => p.id === selectedId) || products[0];

    const [selections, setSelections] = useState({});
    const [title, setTitle] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const submitDesign = (e) => {
        e.preventDefault();
        if (!auth?.user) {
            router.visit('/login');
            return;
        }
        const payload = {};
        (selectedProduct?.customizable_zones_config || []).forEach((z) => {
            payload[z.zone] = selections[`${selectedProduct.id}_${z.zone}`] || z.options?.[0];
        });
        setSubmitting(true);
        router.post(
            '/studio/submit',
            {
                base_product_id: selectedProduct.id,
                title: title || `${selectedProduct.name} Concept`,
                customization_payload: payload,
            },
            {
                onFinish: () => setSubmitting(false),
            }
        );
    };

    const handleSelect = (zone, value) => {
        setSelections((prev) => ({
            ...prev,
            [`${selectedProduct?.id}_${zone}`]: value,
        }));
    };

    return (
        <AppLayout>
            <Head title="Community Design Studio" />

            <div className="max-w-7xl mx-auto px-6 py-16">
                <div className="mb-10">
                    <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-[#C8A96E] flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5" /> Design Studio Module
                    </span>
                    <h1 className="mt-2 font-serif text-4xl md:text-5xl text-[#F6F2EB]">Community Design Studio</h1>
                    <p className="mt-2 text-sm text-white/60 max-w-2xl leading-relaxed">
                        Every LTJ silhouette balances <strong className="text-[#F6F2EB]">Brand-Locked Heritage Layers</strong> (immutable craftsmanship seals) with <strong className="text-[#DFC38D]">Customizable Zones</strong> where creators sculpt their vision.
                    </p>
                </div>

                {/* Product Selector Dock */}
                <div className="flex flex-wrap gap-3 mb-9">
                    {products.map((product) => {
                        const active = selectedProduct?.id === product.id;
                        return (
                            <button
                                key={product.id}
                                type="button"
                                onClick={() => setSelectedId(product.id)}
                                className={`px-5 py-3 rounded-2xl text-left transition cursor-pointer ${
                                    active
                                        ? 'ltj-glass-prestige ring-1 ring-[#C8A96E]/55 text-[#F6F2EB]'
                                        : 'ltj-glass-panel text-white/65 hover:border-white/25'
                                }`}
                            >
                                <span className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#C8A96E]">
                                    {product.sku}
                                </span>
                                <span className="font-serif text-base font-medium">{product.name}</span>
                            </button>
                        );
                    })}
                </div>

                {selectedProduct && (
                    <div className="grid lg:grid-cols-2 gap-8">
                        {/* Recessed Brand-Locked Vault */}
                        <GlassCard variant="well" className="p-6 md:p-8">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl ltj-glass-panel flex items-center justify-center">
                                        <Lock className="w-4 h-4 text-white/80" />
                                    </div>
                                    <div>
                                        <h2 className="font-serif text-xl text-[#F6F2EB]">Brand-Locked Layers</h2>
                                        <p className="text-xs text-white/50">Protected LTJ DNA · Cannot be altered</p>
                                    </div>
                                </div>
                                <span className="font-mono text-[10px] uppercase tracking-[0.18em] px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-white/75">
                                    Immutable
                                </span>
                            </div>

                            <div className="space-y-3">
                                {Object.entries(selectedProduct.brand_locked_config || {}).map(([key, value]) => (
                                    <div
                                        key={key}
                                        className="rounded-xl ltj-glass-panel p-4 flex items-center justify-between gap-4"
                                    >
                                        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/50">
                                            {key.replaceAll('_', ' ')}
                                        </span>
                                        <span className="text-sm font-medium text-[#F6F2EB] text-right">{value}</span>
                                    </div>
                                ))}
                            </div>
                        </GlassCard>

                        {/* Illuminated Customizable Zones Workbench */}
                        <GlassCard variant="prestige" className="p-6 md:p-8">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-[#C8A96E]/20 border border-[#C8A96E]/40 flex items-center justify-center">
                                        <Palette className="w-4 h-4 text-[#DFC38D]" />
                                    </div>
                                    <div>
                                        <h2 className="font-serif text-xl text-[#F6F2EB]">Customizable Zones</h2>
                                        <p className="text-xs text-[#DFC38D]/85">Configure options for your concept</p>
                                    </div>
                                </div>
                                <span className="font-mono text-[10px] uppercase tracking-[0.18em] px-2.5 py-1 rounded-full bg-[#C8A96E]/20 border border-[#C8A96E]/40 text-[#DFC38D]">
                                    Editable
                                </span>
                            </div>

                            <div className="space-y-6">
                                {(selectedProduct.customizable_zones_config || []).map((zone) => {
                                    const current = selections[`${selectedProduct.id}_${zone.zone}`] || zone.options?.[0];
                                    const isColor = zone.zone === 'colorway';
                                    return (
                                        <div key={zone.zone}>
                                            <label className="block font-mono text-[11px] uppercase tracking-[0.16em] text-white/65 mb-2.5">
                                                {zone.label} · <span className="text-[#DFC38D]">{current}</span>
                                            </label>
                                            <div className="flex flex-wrap gap-2.5">
                                                {(zone.options || []).map((opt) => (
                                                    <button
                                                        key={opt}
                                                        type="button"
                                                        onClick={() => handleSelect(zone.zone, opt)}
                                                        className={`cursor-pointer transition ${
                                                            isColor
                                                                ? `w-9 h-9 rounded-full border-2 shadow-lg ${
                                                                      current === opt
                                                                          ? 'border-[#DFC38D] scale-110 ring-2 ring-[#C8A96E]/35'
                                                                          : 'border-white/25 hover:scale-105'
                                                                  }`
                                                                : `px-3.5 py-2 rounded-xl text-xs transition ${
                                                                      current === opt
                                                                          ? 'ltj-btn-gold font-semibold'
                                                                          : 'ltj-glass-well text-white/75 hover:border-[#C8A96E]/45'
                                                                  }`
                                                        }`}
                                                        style={isColor ? { backgroundColor: opt } : undefined}
                                                        title={opt}
                                                    >
                                                        {!isColor && opt}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <form onSubmit={submitDesign} className="mt-8 pt-6 border-t border-white/10 space-y-3">
                                <label className="block font-mono text-[11px] uppercase tracking-[0.16em] text-white/65">
                                    Design Concept Title
                                </label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder={`e.g. Midnight ${selectedProduct.name}`}
                                    className="w-full rounded-xl ltj-input-glass px-4 py-2.5 text-sm"
                                    required
                                />
                                <GlassButton type="submit" variant="gold" size="lg" disabled={submitting} className="w-full">
                                    <Send className="w-3.5 h-3.5" />
                                    {submitting
                                        ? 'Submitting...'
                                        : auth?.user
                                            ? 'Submit to Community Voting'
                                            : 'Sign In to Submit Design'}
                                </GlassButton>
                            </form>
                        </GlassCard>
                    </div>
                )}

                {/* Recent Community Submissions */}
                <div className="mt-16">
                    <h2 className="font-serif text-2xl md:text-3xl text-[#F6F2EB] mb-6">Recent Community Submissions</h2>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {recentDesigns.map((design) => (
                            <GlassCard key={design.id} tilt interactive className="p-6">
                                <div className="flex items-center justify-between text-xs mb-3">
                                    <span className="font-mono text-[#DFC38D]">{design.design_code}</span>
                                    <span className="uppercase tracking-wider text-[10px] px-2.5 py-0.5 rounded-full ltj-glass-well text-white/75">
                                        {design.status.replaceAll('_', ' ')}
                                    </span>
                                </div>
                                <h3 className="font-serif text-lg text-[#F6F2EB]">
                                    {design.title || design.base_product?.name}
                                </h3>
                                <p className="text-xs text-white/50 mt-1">
                                    by {design.user?.name} · {design.base_product?.sku}
                                </p>
                                <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-white/60">
                                    <span className="flex items-center gap-1.5 text-[#DFC38D] font-mono">
                                        <ThumbsUp className="w-3.5 h-3.5" /> {design.votes_count} votes
                                    </span>
                                    <span className="capitalize">Tier: {design.user?.membership_tier}</span>
                                </div>
                            </GlassCard>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
