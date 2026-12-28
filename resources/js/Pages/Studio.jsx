import { Head, Link, router, usePage } from '@inertiajs/react';
import { Lock, Send, ThumbsUp } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';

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

    const selectedPhoto = selectedProduct?.thumbnail_url || selectedProduct?.image_url || null;

    return (
        <AppLayout>
            <Head title="Co-Design Atelier" />

            <div className="max-w-7xl mx-auto px-6 py-12 md:py-16 space-y-16">
                {/* Editorial Header */}
                <div className="border-b border-[#383115]/15 pb-6">
                    <span className="text-[11px] uppercase tracking-[0.2em] ltj-gold-ink font-medium">
                        Custom Tailoring
                    </span>
                    <h1 className="mt-1.5 font-serif text-4xl md:text-5xl font-normal ltj-ink">
                        Co-Design Atelier
                    </h1>
                    <p className="mt-2 text-sm ltj-muted max-w-2xl leading-relaxed">
                        Select a base silhouette to pair fixed <strong className="ltj-ink font-medium">House Tailoring Specs</strong> with your custom finishes, then submit directly to community voting.
                    </p>
                </div>

                {/* Clean Horizontal Product Selector */}
                <div className="flex flex-wrap items-center gap-6 border-b border-[#383115]/15">
                    {products.map((product) => {
                        const active = selectedProduct?.id === product.id;
                        return (
                            <button
                                key={product.id}
                                type="button"
                                onClick={() => setSelectedId(product.id)}
                                className={`pb-3 -mb-px border-b-2 text-left transition cursor-pointer ${
                                    active
                                        ? 'border-[#383115] ltj-ink'
                                        : 'border-transparent ltj-muted hover:ltj-ink'
                                }`}
                            >
                                <span className="block font-mono text-[10px] uppercase tracking-[0.16em] ltj-gold-ink">
                                    {product.sku}
                                </span>
                                <span className="font-serif text-base">{product.name}</span>
                            </button>
                        );
                    })}
                </div>

                {/* Main Split Studio Stage */}
                {selectedProduct && (
                    <div className="grid lg:grid-cols-12 gap-12 items-start">
                        {/* Left: Real Base Product Photography + House Tailoring Specs */}
                        <div className="lg:col-span-6 space-y-8">
                            <div className="relative aspect-[4/5] w-full max-w-lg rounded-sm overflow-hidden bg-[#EFE6DC] border border-[#383115]/12">
                                {selectedPhoto ? (
                                    <img
                                        src={selectedPhoto}
                                        alt={selectedProduct.name}
                                        className="w-full h-full object-cover object-center"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center font-serif text-xl ltj-muted">
                                        {selectedProduct.name}
                                    </div>
                                )}

                                {activeSwatch && (
                                    <div className="absolute bottom-3.5 left-3.5 inline-flex items-center gap-2 px-3 py-1.5 rounded-sm bg-white/92 border border-[#383115]/15 text-[11px] font-mono ltj-ink">
                                        <span
                                            className="w-3.5 h-3.5 rounded-full border border-black/20"
                                            style={{ backgroundColor: activeSwatch }}
                                        />
                                        <span>{activeSwatch}</span>
                                    </div>
                                )}
                            </div>

                            {Object.keys(selectedProduct.brand_locked_config || {}).length > 0 && (
                                <div className="max-w-lg space-y-3">
                                    <div className="flex items-center justify-between border-b border-[#383115]/15 pb-2.5">
                                        <h2 className="font-serif text-xl ltj-ink inline-flex items-center gap-2">
                                            <Lock className="w-3.5 h-3.5 ltj-gold-ink" /> House Tailoring Specs
                                        </h2>
                                        <span className="text-[10px] uppercase tracking-[0.16em] ltj-muted">
                                            Fixed
                                        </span>
                                    </div>

                                    <dl className="divide-y divide-[#383115]/10">
                                        {Object.entries(selectedProduct.brand_locked_config || {}).map(([key, value]) => (
                                            <div key={key} className="py-3 flex items-center justify-between gap-4 text-sm">
                                                <dt className="text-xs uppercase tracking-[0.12em] ltj-muted">
                                                    {key.replaceAll('_', ' ')}
                                                </dt>
                                                <dd className="font-medium ltj-ink text-right">{String(value)}</dd>
                                            </div>
                                        ))}
                                    </dl>
                                </div>
                            )}
                        </div>

                        {/* Right: Custom Finishes Configurator */}
                        <div className="lg:col-span-6 rounded-sm border border-[#383115]/15 bg-white/86 p-7 md:p-9 space-y-8">
                            <div className="flex items-baseline justify-between border-b border-[#383115]/15 pb-3">
                                <div>
                                    <h2 className="font-serif text-2xl ltj-ink">Custom Finishes</h2>
                                    <p className="text-xs ltj-muted mt-1">
                                        Configure colorway and detailing for {selectedProduct.name}.
                                    </p>
                                </div>
                                <span className="text-[10px] uppercase tracking-[0.16em] ltj-gold-ink font-medium">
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
                                            <label className="block text-[11px] uppercase tracking-[0.16em] ltj-muted mb-2.5">
                                                {zone.label} · <span className="ltj-ink font-medium">{current}</span>
                                            </label>
                                            <div className="flex flex-wrap gap-2.5">
                                                {(zone.options || []).map((opt) => (
                                                    <button
                                                        key={opt}
                                                        type="button"
                                                        onClick={() => handleSelect(zone.zone, opt)}
                                                        className={`cursor-pointer transition ${
                                                            isColor
                                                                ? `w-9 h-9 rounded-sm border-2 ${
                                                                      current === opt
                                                                          ? 'border-[#383115] ring-2 ring-[#383115]/25'
                                                                          : 'border-black/15 hover:border-[#383115]/50'
                                                                  }`
                                                                : `px-3.5 py-2 rounded-sm text-xs border ${
                                                                      current === opt
                                                                          ? 'bg-[#383115] border-[#383115] text-[#FAF5E4]'
                                                                          : 'bg-white border-[#383115]/18 ltj-ink hover:border-[#383115]'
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

                            <form onSubmit={submitDesign} className="pt-6 border-t border-[#383115]/15 space-y-4">
                                <div>
                                    <label className="block text-[11px] uppercase tracking-[0.16em] ltj-muted mb-2">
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
                                </div>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-sm bg-[#383115] text-[#FAF5E4] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#4F451D] disabled:opacity-50 transition cursor-pointer"
                                >
                                    <Send className="w-3.5 h-3.5" />
                                    {submitting
                                        ? 'Submitting...'
                                        : auth?.user
                                          ? 'Submit Concept'
                                          : 'Sign In to Submit'}
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {/* Recent Submissions with Real Product Photography */}
                <section className="border-t border-[#383115]/15 pt-14">
                    <div className="flex items-baseline justify-between mb-8">
                        <h2 className="font-serif text-3xl ltj-ink">Recent Submissions</h2>
                        <Link href="/creators" className="text-xs ltj-ink font-medium underline underline-offset-4">
                            View gallery
                        </Link>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-8">
                        {recentDesigns.map((design) => {
                            const thumb = design.base_product?.thumbnail_url || design.base_product?.image_url || null;
                            return (
                                <Link
                                    key={design.id}
                                    href="/creators"
                                    className="group flex items-start gap-4 pb-6 border-b border-[#383115]/12"
                                >
                                    <div className="w-20 aspect-[4/5] shrink-0 overflow-hidden rounded-sm bg-[#EFE6DC]">
                                        {thumb && (
                                            <img
                                                src={thumb}
                                                alt={design.title || design.base_product?.name}
                                                loading="lazy"
                                                className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                                            />
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1 flex flex-col justify-between self-stretch py-0.5">
                                        <div>
                                            <div className="text-[10px] uppercase tracking-[0.14em] ltj-gold-ink">
                                                {design.design_code} · {design.status.replaceAll('_', ' ')}
                                            </div>
                                            <h3 className="font-serif text-lg ltj-ink group-hover:underline underline-offset-4 mt-1 leading-snug">
                                                {design.title || design.base_product?.name}
                                            </h3>
                                            <div className="text-xs ltj-muted mt-0.5 truncate">
                                                by {design.user?.name}
                                            </div>
                                        </div>
                                        <div className="pt-2 text-xs ltj-ink inline-flex items-center gap-1.5 tabular-nums">
                                            <ThumbsUp className="w-3 h-3 ltj-gold-ink" /> {design.votes_count} votes
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </section>
            </div>
        </AppLayout>
    );
}
