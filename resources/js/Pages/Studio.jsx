import { Head, Link, router, usePage } from '@inertiajs/react';
import { Lock, Send, ThumbsUp } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import EditorialPageHeader from '@/Components/ui/EditorialPageHeader';
import { useNoAutofill } from '@/lib/useNoAutofill';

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

    const noAutofill = useNoAutofill();

    return (
        <AppLayout>
            <Head title="Co-Design Atelier" />

            <div className="ltj-page py-4 space-y-16">
                {/* Editorial Header */}
                <EditorialPageHeader
                    title="Design your own"
                    subtitle="Pick a pattern, choose the finishes, and put it to the members’ vote. The cut itself stays ours."
                    className="!mb-8"
                />

                <div className="flex gap-2 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 pb-2" role="group" aria-label="Choose a pattern">
                    {products.map((product) => {
                        const active = selectedProduct?.id === product.id;
                        const photo = product.thumbnail_url || product.image_url;
                        return (
                            <button
                                key={product.id}
                                type="button"
                                aria-pressed={active}
                                onClick={() => setSelectedId(product.id)}
                                className={`w-32 sm:w-40 shrink-0 text-left cursor-pointer p-1.5 border-2 rounded-2xl ${
                                    active ? 'border-cobalt' : 'border-transparent'
                                }`}
                            >
                                <span className="block aspect-square overflow-hidden rounded-xl bg-fog">
                                    {photo && <img src={photo} alt="" className="w-full h-full object-cover" />}
                                </span>
                                <span className="block mt-2 text-sm font-medium leading-snug">{product.name}</span>
                            </button>
                        );
                    })}
                </div>

                {/* Main Split Studio Stage */}
                {selectedProduct && (
                    <div className="grid lg:grid-cols-12 gap-12 items-start">
                        {/* Left: Real Base Product Photography + House Tailoring Specs */}
                        <div className="lg:col-span-6 space-y-8">
                            <div className="relative aspect-[4/5] max-h-[80svh] w-full overflow-hidden rounded-3xl bg-fog">
                                {selectedPhoto ? (
                                    <img
                                        src={selectedPhoto}
                                        alt={selectedProduct.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center font-serif text-xl ltj-muted">
                                        {selectedProduct.name}
                                    </div>
                                )}

                                {activeSwatch && (
                                    <div className="absolute bottom-3.5 left-3.5 inline-flex items-center gap-2 px-3 py-1.5 rounded-sm bg-white/92 border border-ink/15 text-xs font-mono ltj-ink">
                                        <span
                                            className="w-3.5 h-3.5 rounded-full border border-black/20"
                                            style={{ backgroundColor: activeSwatch }}
                                        />
                                        <span>{activeSwatch}</span>
                                    </div>
                                )}
                            </div>

                            {Object.keys(selectedProduct.brand_locked_config || {}).length > 0 && (
                                <div className="max-w-2xl space-y-3">
                                    <div className="flex items-center justify-between border-b border-ink/15 pb-2.5">
                                        <h2 className="font-serif text-xl ltj-ink inline-flex items-center gap-2">
                                            <Lock className="w-3.5 h-3.5 ltj-gold-ink" /> House Tailoring Specs
                                        </h2>
                                        <span className="text-xs ltj-muted">
                                            Fixed
                                        </span>
                                    </div>

                                    <dl className="divide-y divide-ink/10">
                                        {Object.entries(selectedProduct.brand_locked_config || {}).map(([key, value]) => (
                                            <div key={key} className="py-3 flex items-center justify-between gap-4 text-sm">
                                                <dt className="text-xs ltj-muted">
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
                        <div className="lg:col-span-6 lg:sticky lg:top-24 rounded-3xl border border-ink/12 p-5 sm:p-8 space-y-8">
                            <div className="flex items-baseline justify-between border-b border-ink/15 pb-3">
                                <div>
                                    <h2 className="font-serif text-2xl ltj-ink">Custom Finishes</h2>
                                    <p className="text-xs ltj-muted mt-1">
                                        Configure colorway and detailing for {selectedProduct.name}.
                                    </p>
                                </div>
                                <span className="text-xs ltj-gold-ink font-medium">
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
                                            <label className="block text-base mb-2.5">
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
                                                                ? `w-11 h-11 rounded-full border-2 ${
                                                                      current === opt
                                                                          ? 'border-white ring-2 ring-cobalt'
                                                                          : 'border-black/15 hover:border-ink/50'
                                                                  }`
                                                                : `px-4 min-h-11 rounded-full text-base border ${
                                                                      current === opt
                                                                          ? 'bg-ink border-ink text-white'
                                                                          : 'bg-white border-ink/18 ltj-ink hover:border-ink'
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

                            <form onSubmit={submitDesign} className="pt-6 border-t border-ink/15 space-y-4">
                                <div>
                                    <label className="block text-base mb-2">
                                        Design Concept Title
                                    </label>
                                    <input
                                        {...noAutofill}
                                        type="text"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        placeholder={`e.g. Midnight ${selectedProduct.name}`}
                                        className="w-full rounded-sm ltj-input-glass px-4 h-12 text-base"
                                        required
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-cobalt text-white text-base font-medium hover:bg-cobalt-deep disabled:opacity-50 transition cursor-pointer"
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
                <section className="border-t border-ink/15 pt-14">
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
                                    className="group flex items-start gap-4 pb-6 border-b border-ink/12"
                                >
                                    <div className="w-20 aspect-[4/5] shrink-0 overflow-hidden rounded-sm bg-fog">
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
                                            <div className="text-xs ltj-gold-ink">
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
