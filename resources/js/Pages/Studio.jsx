import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import MotionReveal from '@/Components/ui/MotionReveal';
import { Lock, Palette, Send, ThumbsUp } from 'lucide-react';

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

    const colorZone = (selectedProduct?.customizable_zones_config || []).find((z) => z.zone === 'colorway');
    const activeSwatch = colorZone
        ? selections[`${selectedProduct.id}_colorway`] || colorZone.options?.[0]
        : null;

    return (
        <AppLayout>
            <Head title="Co-Design Atelier" />

            <div className="max-w-7xl mx-auto px-6 py-16">
                <div className="mb-10">
                    <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#72532B]">
                        Custom Tailoring
                    </span>
                    <h1 className="mt-2 font-serif text-4xl md:text-5xl text-[#161618]">Co-Design Atelier</h1>
                    <p className="mt-2 text-sm text-[#5E5B55] max-w-2xl leading-relaxed">
                        Every customizable silhouette pairs <strong className="text-[#161618]">House Tailoring Specs</strong> (fixed garment construction and seals) with <strong className="text-[#72532B]">Custom Finishes</strong> submitted directly to community voting.
                    </p>
                </div>

                {/* Product Selector */}
                <div className="flex flex-wrap gap-3 mb-9">
                    {products.map((product) => {
                        const active = selectedProduct?.id === product.id;
                        return (
                            <button
                                key={product.id}
                                type="button"
                                onClick={() => setSelectedId(product.id)}
                                className={`px-5 py-3 rounded-2xl text-left transition duration-200 cursor-pointer active:scale-95 ${
                                    active
                                        ? 'ltj-glass-prestige ring-2 ring-[#8C6A3D] scale-[1.02] text-[#161618]'
                                        : 'ltj-glass-panel text-[#5E5B55] hover:text-[#161618] hover:-translate-y-0.5'
                                }`}
                            >
                                <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#72532B]">
                                    {product.sku}
                                </span>
                                <span className="font-serif text-base font-medium text-[#161618]">{product.name}</span>
                            </button>
                        );
                    })}
                </div>

                {selectedProduct && (
                    <div className="grid lg:grid-cols-2 gap-8">
                        <MotionReveal>
                            <GlassCard variant="well" className="p-6 md:p-8 h-full">
                                <div className="flex items-center justify-between mb-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl ltj-glass-panel flex items-center justify-center">
                                            <Lock className="w-4 h-4 text-[#161618]" />
                                        </div>
                                        <div>
                                            <h2 className="font-serif text-xl text-[#161618]">House Tailoring Specs</h2>
                                            <p className="text-xs text-[#5E5B55]">Standard garment construction</p>
                                        </div>
                                    </div>
                                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] px-2.5 py-1 rounded-full bg-white/80 border border-[#161618]/10 text-[#5E5B55]">
                                        Fixed
                                    </span>
                                </div>

                                <div className="space-y-3">
                                    {Object.entries(selectedProduct.brand_locked_config || {}).map(([key, value]) => (
                                        <div
                                            key={key}
                                            className="rounded-xl ltj-glass-panel p-4 flex items-center justify-between gap-4 transition-transform duration-200 hover:translate-x-0.5"
                                        >
                                            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#5E5B55]">
                                                {key.replaceAll('_', ' ')}
                                            </span>
                                            <span className="text-sm font-medium text-[#161618] text-right">{value}</span>
                                        </div>
                                    ))}
                                </div>
                            </GlassCard>
                        </MotionReveal>

                        <MotionReveal delayMs={100}>
                            <GlassCard variant="prestige" className="p-6 md:p-8 h-full">
                                <div className="flex items-center justify-between mb-5">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-xl bg-[#8C6A3D]/15 border border-[#8C6A3D]/30 flex items-center justify-center">
                                            <Palette className="w-4 h-4 text-[#72532B]" />
                                        </div>
                                        <div>
                                            <h2 className="font-serif text-xl text-[#161618]">Custom Finishes</h2>
                                            <p className="text-xs text-[#72532B]">Configure colorway and artwork details</p>
                                        </div>
                                    </div>
                                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] px-2.5 py-1 rounded-full bg-[#8C6A3D]/15 border border-[#8C6A3D]/30 text-[#72532B]">
                                        Editable
                                    </span>
                                </div>

                                {/* Animated Live Swatch Preview Strip */}
                                <div className="ltj-glass-panel rounded-xl p-3.5 mb-6 flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="w-9 h-9 rounded-full border-2 border-white shadow-md transition-all duration-300"
                                            style={{ backgroundColor: activeSwatch || '#161618' }}
                                        />
                                        <div>
                                            <div className="font-mono text-[10px] uppercase tracking-wider text-[#5E5B55]">
                                                Active Specification
                                            </div>
                                            <div className="text-xs font-medium text-[#161618]">
                                                {selectedProduct.name}
                                                {activeSwatch && ` · ${activeSwatch}`}
                                            </div>
                                        </div>
                                    </div>
                                    <span className="font-mono text-[10px] text-[#72532B]">
                                        {(selectedProduct.customizable_zones_config || []).length} Zones
                                    </span>
                                </div>

                                <div className="space-y-6">
                                    {(selectedProduct.customizable_zones_config || []).map((zone) => {
                                        const current =
                                            selections[`${selectedProduct.id}_${zone.zone}`] || zone.options?.[0];
                                        const isColor = zone.zone === 'colorway';
                                        return (
                                            <div key={zone.zone}>
                                                <label className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#5E5B55] mb-2.5">
                                                    {zone.label} · <span className="text-[#161618]">{current}</span>
                                                </label>
                                                <div className="flex flex-wrap gap-2.5">
                                                    {(zone.options || []).map((opt) => (
                                                        <button
                                                            key={opt}
                                                            type="button"
                                                            onClick={() => handleSelect(zone.zone, opt)}
                                                            className={`cursor-pointer transition-all duration-200 active:scale-90 ${
                                                                isColor
                                                                    ? `w-9 h-9 rounded-full border-2 shadow-sm ${
                                                                          current === opt
                                                                              ? 'border-[#161618] scale-115 ring-2 ring-[#8C6A3D]/45'
                                                                              : 'border-[#161618]/20 hover:scale-105'
                                                                      }`
                                                                    : `px-3.5 py-2 rounded-xl text-xs ${
                                                                          current === opt
                                                                              ? 'ltj-btn-primary font-medium scale-[1.03]'
                                                                              : 'ltj-glass-panel text-[#161618] hover:border-[#8C6A3D]/45 hover:-translate-y-0.5'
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

                                <form onSubmit={submitDesign} className="mt-8 pt-6 border-t border-[#161618]/10 space-y-3">
                                    <label className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#5E5B55]">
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
                                    <GlassButton type="submit" variant="primary" size="lg" disabled={submitting} className="w-full">
                                        <Send className="w-3.5 h-3.5" />
                                        {submitting
                                            ? 'Submitting...'
                                            : auth?.user
                                              ? 'Submit Design'
                                              : 'Sign In to Submit'}
                                    </GlassButton>
                                </form>
                            </GlassCard>
                        </MotionReveal>
                    </div>
                )}

                <div className="mt-16">
                    <h2 className="font-serif text-2xl md:text-3xl text-[#161618] mb-6">Recent Submissions</h2>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {recentDesigns.map((design, idx) => (
                            <MotionReveal key={design.id} delayMs={Math.min(idx * 65, 330)}>
                                <GlassCard tilt interactive className="p-6 h-full">
                                    <div className="flex items-center justify-between text-xs mb-3">
                                        <span className="font-mono text-[#72532B]">{design.design_code}</span>
                                        <span className="uppercase tracking-wider text-[10px] px-2.5 py-0.5 rounded-full ltj-glass-well text-[#5E5B55]">
                                            {design.status.replaceAll('_', ' ')}
                                        </span>
                                    </div>
                                    <h3 className="font-serif text-lg text-[#161618]">
                                        {design.title || design.base_product?.name}
                                    </h3>
                                    <p className="text-xs text-[#5E5B55] mt-1">
                                        by {design.user?.name} · {design.base_product?.sku}
                                    </p>
                                    <div className="mt-5 pt-3 border-t border-[#161618]/10 flex items-center justify-between text-xs text-[#5E5B55]">
                                        <span className="flex items-center gap-1.5 text-[#161618] font-mono">
                                            <ThumbsUp className="w-3.5 h-3.5 text-[#8C6A3D]" /> {design.votes_count} votes
                                        </span>
                                        <span className="capitalize">Tier: {design.user?.membership_tier}</span>
                                    </div>
                                </GlassCard>
                            </MotionReveal>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
