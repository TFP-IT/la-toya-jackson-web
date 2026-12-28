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
                    <span className="font-mono text-[10px] uppercase tracking-[0.24em] ltj-gold-ink">
                        Custom Tailoring
                    </span>
                    <h1 className="mt-2 font-serif text-4xl md:text-5xl ltj-ink">Co-Design Atelier</h1>
                    <p className="mt-2 text-sm ltj-muted max-w-2xl leading-relaxed">
                        Every customizable silhouette pairs <strong className="ltj-ink">House Tailoring Specs</strong> (fixed garment construction and seals) with <strong className="ltj-gold-ink">Custom Finishes</strong> submitted directly to community voting.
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
                                className={`px-5 py-3 rounded-sm text-left transition duration-200 cursor-pointer active:scale-95 ${
                                    active
                                        ? 'ltj-glass-prestige ring-2 ring-[#E7C888] scale-[1.02] ltj-ink'
                                        : 'ltj-glass-panel ltj-muted hover:ltj-ink hover:-translate-y-0.5'
                                }`}
                            >
                                <span className="block font-mono text-[10px] uppercase tracking-[0.18em] ltj-gold-ink">
                                    {product.sku}
                                </span>
                                <span className="font-serif text-base font-medium ltj-ink">{product.name}</span>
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
                                        <div className="w-10 h-10 rounded-sm ltj-glass-panel flex items-center justify-center">
                                            <Lock className="w-4 h-4 ltj-gold-ink" />
                                        </div>
                                        <div>
                                            <h2 className="font-serif text-xl ltj-ink">House Tailoring Specs</h2>
                                            <p className="text-xs ltj-muted">Standard garment construction</p>
                                        </div>
                                    </div>
                                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] px-2.5 py-1 rounded-full bg-white/10 border border-[#383115]/15 ltj-muted">
                                        Fixed
                                    </span>
                                </div>

                                <div className="space-y-3">
                                    {Object.entries(selectedProduct.brand_locked_config || {}).map(([key, value]) => (
                                        <div
                                            key={key}
                                            className="rounded-sm ltj-glass-panel p-4 flex items-center justify-between gap-4 transition-transform duration-200 hover:translate-x-0.5"
                                        >
                                            <span className="font-mono text-[11px] uppercase tracking-[0.12em] ltj-muted">
                                                {key.replaceAll('_', ' ')}
                                            </span>
                                            <span className="text-sm font-medium ltj-ink text-right">{value}</span>
                                        </div>
                                    ))}
                                </div>
                            </GlassCard>
                        </MotionReveal>

                        <MotionReveal delayMs={100}>
                            <GlassCard variant="prestige" className="p-6 md:p-8 h-full">
                                <div className="flex items-center justify-between mb-5">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-sm bg-[#E7C888]/15 border border-[#E7C888]/35 flex items-center justify-center">
                                            <Palette className="w-4 h-4 ltj-gold-ink" />
                                        </div>
                                        <div>
                                            <h2 className="font-serif text-xl ltj-ink">Custom Finishes</h2>
                                            <p className="text-xs ltj-gold-ink">Configure colorway and artwork details</p>
                                        </div>
                                    </div>
                                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] px-2.5 py-1 rounded-full bg-[#E7C888]/15 border border-[#E7C888]/35 ltj-gold-ink">
                                        Editable
                                    </span>
                                </div>

                                {/* Live Swatch Preview Strip */}
                                <div className="ltj-glass-panel rounded-sm p-3.5 mb-6 flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div
                                            className="w-9 h-9 rounded-full border-2 border-[#E7C888]/70 shadow-[0_0_20px_rgba(231,200,136,0.3)] transition-all duration-300"
                                            style={{ backgroundColor: activeSwatch || '#E7C888' }}
                                        />
                                        <div>
                                            <div className="font-mono text-[10px] uppercase tracking-wider ltj-muted">
                                                Active Specification
                                            </div>
                                            <div className="text-xs font-medium ltj-ink">
                                                {selectedProduct.name}
                                                {activeSwatch && ` · ${activeSwatch}`}
                                            </div>
                                        </div>
                                    </div>
                                    <span className="font-mono text-[10px] ltj-gold-ink">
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
                                                <label className="block font-mono text-[11px] uppercase tracking-[0.14em] ltj-muted mb-2.5">
                                                    {zone.label} · <span className="ltj-ink">{current}</span>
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
                                                                              ? 'border-[#E7C888] scale-115 ring-2 ring-[#E7C888]/45'
                                                                              : 'border-white/25 hover:scale-105'
                                                                      }`
                                                                    : `px-3.5 py-2 rounded-sm text-xs ${
                                                                          current === opt
                                                                              ? 'ltj-btn-primary font-semibold scale-[1.03]'
                                                                              : 'ltj-glass-panel ltj-ink hover:border-[#E7C888]/45 hover:-translate-y-0.5'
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

                                <form onSubmit={submitDesign} className="mt-8 pt-6 border-t border-[#383115]/12 space-y-3">
                                    <label className="block font-mono text-[11px] uppercase tracking-[0.14em] ltj-muted">
                                        Design Concept Title
                                    </label>
                                    <input
                                        type="text"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        placeholder={`e.g. Midnight ${selectedProduct.name}`}
                                        className="w-full rounded-sm ltj-input-glass px-4 py-2.5 text-sm"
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
                    <h2 className="font-serif text-2xl md:text-3xl ltj-ink mb-6">Recent Submissions</h2>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {recentDesigns.map((design, idx) => (
                            <MotionReveal key={design.id} delayMs={Math.min(idx * 65, 330)}>
                                <GlassCard tilt interactive className="p-6 h-full">
                                    <div className="flex items-center justify-between text-xs mb-3">
                                        <span className="font-mono ltj-gold-ink">{design.design_code}</span>
                                        <span className="uppercase tracking-wider text-[10px] px-2.5 py-0.5 rounded-full ltj-glass-well ltj-muted">
                                            {design.status.replaceAll('_', ' ')}
                                        </span>
                                    </div>
                                    <h3 className="font-serif text-lg ltj-ink">
                                        {design.title || design.base_product?.name}
                                    </h3>
                                    <p className="text-xs ltj-muted mt-1">
                                        by {design.user?.name} · {design.base_product?.sku}
                                    </p>
                                    <div className="mt-5 pt-3 border-t border-[#383115]/12 flex items-center justify-between text-xs ltj-muted">
                                        <span className="flex items-center gap-1.5 ltj-ink font-mono">
                                            <ThumbsUp className="w-3.5 h-3.5 ltj-gold-ink" /> {design.votes_count} votes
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
