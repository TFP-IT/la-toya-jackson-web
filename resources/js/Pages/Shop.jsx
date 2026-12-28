import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import GlassModal from '@/Components/ui/GlassModal';
import ProductVisualStage from '@/Components/ui/ProductVisualStage';
import { CheckCircle2, Palette, RefreshCw, Repeat, ShieldCheck, ShoppingBag, Sparkles, Tag } from 'lucide-react';

const CONDITION_MULTIPLIERS = {
    mint: 1.0,
    excellent: 0.85,
    good: 0.7,
    needs_repair: 0.4,
};

export default function Shop({ products = [], activeTier = 'all', userBargains = {}, exchangeableProducts = [] }) {
    const { auth, currency, errors } = usePage().props;
    const rate = currency?.rate || 1;
    const symbol = currency?.symbol || '$';

    const [bargainProduct, setBargainProduct] = useState(null);
    const [loadingOptions, setLoadingOptions] = useState(false);
    const [modalData, setModalData] = useState(null);
    const [selectedPrice, setSelectedPrice] = useState(null);
    const [customPrice, setCustomPrice] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [modalError, setModalError] = useState('');

    const [exchangeProduct, setExchangeProduct] = useState(null);
    const [exchangeForm, setExchangeForm] = useState({
        listing_type: 'trade_in',
        target_product_id: '',
        asking_price: '',
        condition_grade: 'mint',
        exchange_reason: '',
        description: '',
    });

    const filters = [
        { key: 'all', label: 'All Pieces', href: '/shop' },
        { key: 'fast', label: 'FAST (Every 45)', href: '/shop?tier=fast' },
        { key: 'prestige', label: 'PRESTIGE Legacy', href: '/shop?tier=prestige' },
    ];

    const loadBargainModal = async (product) => {
        if (!auth?.user) {
            router.visit('/login');
            return;
        }

        setBargainProduct(product);
        setModalData(null);
        setSelectedPrice(null);
        setCustomPrice('');
        setModalError('');
        setLoadingOptions(true);

        try {
            const response = await fetch(`/products/${product.id}/bargain-options`, {
                headers: { Accept: 'application/json' },
                credentials: 'same-origin',
            });
            const json = await response.json();
            if (!response.ok) {
                setModalError(json.message || 'Unable to load bargain options.');
            } else {
                setModalData(json);
                if (json.options?.length > 0) {
                    setSelectedPrice(json.options[0].price);
                }
                if (json.floor_price) {
                    setCustomPrice(String(json.floor_price));
                }
            }
        } catch {
            setModalError('Network error loading bargain options.');
        } finally {
            setLoadingOptions(false);
        }
    };

    const openExchangeModal = (product) => {
        if (!auth?.user) {
            router.visit('/login');
            return;
        }

        setExchangeProduct(product);
        setExchangeForm({
            listing_type: 'trade_in',
            target_product_id: '',
            asking_price: Number(Number(product.base_price) * 0.75).toFixed(2),
            condition_grade: 'mint',
            exchange_reason: '',
            description: '',
        });
    };

    const submitExchange = (e) => {
        e.preventDefault();
        if (!exchangeProduct) return;

        router.post(
            '/exchange',
            {
                product_id: exchangeProduct.id,
                listing_type: exchangeForm.listing_type,
                target_product_id: exchangeForm.target_product_id || null,
                asking_price: exchangeForm.listing_type === 'resale' ? exchangeForm.asking_price : null,
                condition_grade: exchangeForm.condition_grade,
                exchange_reason: exchangeForm.exchange_reason || null,
                description: exchangeForm.description || null,
            },
            {
                preserveScroll: true,
                onSuccess: () => setExchangeProduct(null),
            }
        );
    };

    const submitInitialOffer = (e) => {
        e.preventDefault();
        if (!bargainProduct || selectedPrice === null) return;
        setSubmitting(true);
        setModalError('');

        router.post(
            `/products/${bargainProduct.id}/bargain`,
            { offered_price: Number(selectedPrice) },
            {
                preserveScroll: true,
                onSuccess: () => setBargainProduct(null),
                onError: (errs) => setModalError(errs.offered_price || 'Unable to submit offer.'),
                onFinish: () => setSubmitting(false),
            }
        );
    };

    const submitReoffer = (e) => {
        e.preventDefault();
        const activeOffer = modalData?.active_offer;
        if (!activeOffer) return;
        setSubmitting(true);
        setModalError('');

        router.patch(
            `/bargains/${activeOffer.id}/reoffer`,
            { offered_price: Number(customPrice) },
            {
                preserveScroll: true,
                onSuccess: () => setBargainProduct(null),
                onError: (errs) => setModalError(errs.offered_price || 'Unable to update offer price.'),
                onFinish: () => setSubmitting(false),
            }
        );
    };

    const acceptCounterOffer = (offerId) => {
        setSubmitting(true);
        router.post(
            `/bargains/${offerId}/accept-counter`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => setBargainProduct(null),
                onFinish: () => setSubmitting(false),
            }
        );
    };

    const addBargainToBag = (offerId) => {
        setSubmitting(true);
        router.post(
            `/bargains/${offerId}/add-to-cart`,
            {},
            {
                onFinish: () => setSubmitting(false),
            }
        );
    };

    const renderBargainTrigger = (product) => {
        const offer = userBargains[product.id];

        if (!product.min_bargain_price) {
            return null;
        }

        if (!offer) {
            return (
                <button
                    type="button"
                    onClick={() => loadBargainModal(product)}
                    className="inline-flex items-center gap-1.5 text-[11px] text-emerald-300 bg-emerald-500/12 border border-emerald-400/25 hover:bg-emerald-500/22 px-3 py-1.5 rounded-lg transition cursor-pointer"
                >
                    <Tag className="w-3.5 h-3.5" />
                    Bargain (Up to 10% off)
                </button>
            );
        }

        const badgeMap = {
            pending: {
                cls: 'text-amber-200 bg-amber-500/15 border-amber-400/30 hover:bg-amber-500/25',
                label: `Offer Pending ($${Number(offer.offered_price).toFixed(2)})`,
            },
            countered: {
                cls: 'text-sky-200 bg-sky-500/15 border-sky-400/30 hover:bg-sky-500/25',
                label: `Countered ($${Number(offer.counter_price).toFixed(2)})`,
            },
            rejected: {
                cls: 'text-rose-200 bg-rose-500/15 border-rose-400/30 hover:bg-rose-500/25',
                label: 'Rejected — Set New Price',
            },
            accepted: {
                cls: 'text-emerald-200 bg-emerald-500/20 border-emerald-400/35 hover:bg-emerald-500/30',
                label: `Accepted ($${Number(offer.effective_price).toFixed(2)})`,
            },
        };

        const meta = badgeMap[offer.status] || badgeMap.pending;

        return (
            <button
                type="button"
                onClick={() => loadBargainModal(product)}
                className={`inline-flex items-center gap-1.5 text-[11px] border px-3 py-1.5 rounded-lg transition cursor-pointer ${meta.cls}`}
            >
                <Tag className="w-3.5 h-3.5" />
                {meta.label}
            </button>
        );
    };

    const activeOffer = modalData?.active_offer;
    const minAllowed = modalData?.floor_price ?? 1;
    const maxAllowed = modalData ? Number((Number(modalData.base_price) - 0.01).toFixed(2)) : undefined;

    const computedTradeInCredit = exchangeProduct
        ? (
            Number(exchangeProduct.base_price) *
            ((Number(exchangeProduct.exchange_credit_pct ?? 70)) / 100) *
            (CONDITION_MULTIPLIERS[exchangeForm.condition_grade] ?? 0.7)
        ).toFixed(2)
        : '0.00';

    const swapTargets = exchangeProduct
        ? exchangeableProducts.filter((item) => item.id !== exchangeProduct.id)
        : [];

    return (
        <AppLayout>
            <Head title="Catalog" />

            <div className="max-w-7xl mx-auto px-6 py-16">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                    <div>
                        <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-[#C8A96E]">
                            Commerce Module
                        </span>
                        <h1 className="mt-2 font-serif text-4xl md:text-5xl text-[#F6F2EB]">Global Catalog</h1>
                        <p className="mt-2 text-sm text-white/60 max-w-xl">
                            Browse rapid-drop FAST silhouettes and serialized PRESTIGE couture editions with live Bargain and Circular Exchange access.
                        </p>
                    </div>

                    <div className="inline-flex flex-wrap items-center gap-1.5 rounded-full ltj-glass-well p-1.5">
                        {filters.map((filter) => (
                            <Link
                                key={filter.key}
                                href={filter.href}
                                className={`px-4 py-2 rounded-full text-[11px] uppercase tracking-[0.16em] transition ${
                                    activeTier === filter.key
                                        ? 'ltj-btn-gold font-semibold'
                                        : 'text-white/70 hover:text-[#F6F2EB]'
                                }`}
                            >
                                {filter.label}
                            </Link>
                        ))}
                    </div>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
                    {products.map((product) => (
                        <GlassCard
                            key={product.id}
                            variant={product.tier === 'prestige' ? 'prestige' : 'default'}
                            tilt
                            interactive
                            className="p-6 flex flex-col justify-between"
                        >
                            <div className="space-y-4">
                                <ProductVisualStage
                                    product={product}
                                    heightClass="h-44"
                                    badge={product.tier === 'prestige' ? 'PRESTIGE' : 'FAST'}
                                />

                                <div>
                                    <h2 className="font-serif text-xl text-[#F6F2EB]">{product.name}</h2>
                                    <p className="mt-0.5 text-xs font-mono text-[#C8A96E]/85">
                                        {product.collection?.name || 'LTJ Collection'}
                                    </p>
                                    <p className="mt-2.5 text-sm text-white/60 leading-relaxed">{product.description}</p>
                                </div>

                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                    {renderBargainTrigger(product)}
                                    {product.is_exchangeable && (
                                        <button
                                            type="button"
                                            onClick={() => openExchangeModal(product)}
                                            className="inline-flex items-center gap-1.5 text-[11px] text-[#DFC38D] bg-[#C8A96E]/12 border border-[#C8A96E]/30 hover:bg-[#C8A96E]/22 px-3 py-1.5 rounded-lg transition cursor-pointer"
                                        >
                                            <Repeat className="w-3.5 h-3.5" />
                                            Exchange / Trade-In
                                        </button>
                                    )}
                                    {product.active_exchange_count > 0 && (
                                        <Link
                                            href={`/exchange?product_id=${product.id}`}
                                            className="inline-flex items-center gap-1 text-[11px] text-sky-300 bg-sky-500/12 border border-sky-400/25 hover:bg-sky-500/22 px-2.5 py-1.5 rounded-lg transition"
                                        >
                                            {product.active_exchange_count} on Exchange
                                        </Link>
                                    )}
                                </div>
                            </div>

                            <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between gap-2">
                                <div>
                                    <span className="font-serif text-2xl text-[#F6F2EB]">
                                        {symbol}{(Number(product.base_price) * rate).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </span>
                                    <span className="block font-mono text-[11px] text-white/45">{product.stock_qty} in stock</span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <GlassButton
                                        type="button"
                                        variant="gold"
                                        size="sm"
                                        onClick={() => router.post('/cart', { product_id: product.id, quantity: 1 }, { preserveScroll: true })}
                                    >
                                        <ShoppingBag className="w-3.5 h-3.5" /> Add
                                    </GlassButton>
                                    {product.is_customizable && (
                                        <GlassButton href="/studio" variant="glass" size="sm">
                                            <Palette className="w-3.5 h-3.5 text-[#C8A96E]" /> Tailor
                                        </GlassButton>
                                    )}
                                </div>
                            </div>
                        </GlassCard>
                    ))}
                </div>
            </div>

            {/* Product Exchange / Trade-In Modal */}
            <GlassModal
                open={Boolean(exchangeProduct)}
                onClose={() => setExchangeProduct(null)}
                badge="LTJ Circular Product Exchange"
                badgeIcon={Repeat}
                badgeTone="emerald"
                title={exchangeProduct?.name}
                subtitle={
                    exchangeProduct
                        ? `${exchangeProduct.sku} · List $${Number(exchangeProduct.base_price).toFixed(2)} USD · Trade-in ceiling ${exchangeProduct.exchange_credit_pct}%`
                        : ''
                }
            >
                {exchangeProduct && (
                    <>
                        {(errors?.asking_price || errors?.target_product_id || errors?.product_id) && (
                            <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-950/50 px-4 py-2.5 text-xs text-rose-200">
                                {errors.asking_price || errors.target_product_id || errors.product_id}
                            </div>
                        )}

                        <form onSubmit={submitExchange} className="mt-5 space-y-4">
                            <div>
                                <label className="block text-xs text-white/60 mb-1.5">Exchange Option</label>
                                <select
                                    value={exchangeForm.listing_type}
                                    onChange={(e) => setExchangeForm((prev) => ({ ...prev, listing_type: e.target.value }))}
                                    className="w-full rounded-xl ltj-input-glass px-3.5 py-2.5 text-sm"
                                >
                                    <option value="trade_in">Trade-In for LTJ 365 Credit / Upgrade</option>
                                    <option value="swap">List for Peer-to-Peer Product Swap</option>
                                    <option value="resale">List for Escrow Resale (10% fee)</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs text-white/60 mb-1.5">Item Condition</label>
                                    <select
                                        value={exchangeForm.condition_grade}
                                        onChange={(e) => setExchangeForm((prev) => ({ ...prev, condition_grade: e.target.value }))}
                                        className="w-full rounded-xl ltj-input-glass px-3.5 py-2.5 text-sm"
                                    >
                                        <option value="mint">Mint (100%)</option>
                                        <option value="excellent">Excellent (85%)</option>
                                        <option value="good">Good (70%)</option>
                                        <option value="needs_repair">Needs Repair (40%)</option>
                                    </select>
                                </div>

                                {exchangeForm.listing_type === 'resale' ? (
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1.5">Asking Price (USD)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="1"
                                            value={exchangeForm.asking_price}
                                            onChange={(e) => setExchangeForm((prev) => ({ ...prev, asking_price: e.target.value }))}
                                            className="w-full rounded-xl ltj-input-glass px-3.5 py-2.5 text-sm"
                                            required
                                        />
                                    </div>
                                ) : (
                                    <div>
                                        <label className="block text-xs text-white/60 mb-1.5">Desired Replacement</label>
                                        <select
                                            value={exchangeForm.target_product_id}
                                            onChange={(e) => setExchangeForm((prev) => ({ ...prev, target_product_id: e.target.value }))}
                                            className="w-full rounded-xl ltj-input-glass px-3.5 py-2.5 text-sm"
                                        >
                                            <option value="">Any / Store Credit</option>
                                            {swapTargets.map((item) => (
                                                <option key={item.id} value={item.id}>
                                                    {item.name} (${Number(item.base_price).toFixed(2)})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>

                            {exchangeForm.listing_type === 'trade_in' && (
                                <div className="ltj-glass-emerald rounded-xl p-3.5 text-xs text-emerald-200 flex items-center justify-between">
                                    <span>Estimated Trade-In Valuation</span>
                                    <span className="font-mono text-sm font-semibold">${computedTradeInCredit} LTJ 365 Credit</span>
                                </div>
                            )}

                            <div>
                                <label className="block text-xs text-white/60 mb-1.5">Notes / Fit Details</label>
                                <textarea
                                    rows={2}
                                    value={exchangeForm.description}
                                    onChange={(e) => setExchangeForm((prev) => ({ ...prev, description: e.target.value }))}
                                    placeholder="Describe garment condition, size, or passport details..."
                                    className="w-full rounded-xl ltj-input-glass px-3.5 py-2.5 text-sm"
                                />
                            </div>

                            <div className="flex items-center justify-between gap-3 pt-1">
                                <Link
                                    href={`/exchange?product_id=${exchangeProduct.id}`}
                                    className="text-xs text-[#C8A96E] hover:underline"
                                >
                                    View Existing Exchange Listings →
                                </Link>
                                <GlassButton type="submit" variant="gold" size="md">
                                    Submit to Exchange
                                </GlassButton>
                            </div>
                        </form>
                    </>
                )}
            </GlassModal>

            {/* Bargain Engine Modal */}
            <GlassModal
                open={Boolean(bargainProduct)}
                onClose={() => setBargainProduct(null)}
                badge="LTJ Bargain Engine"
                badgeIcon={ShieldCheck}
                badgeTone="gold"
                title={bargainProduct?.name}
                subtitle={
                    bargainProduct
                        ? `List Price: $${Number(bargainProduct.base_price).toFixed(2)} USD${
                            modalData ? ` · Max 10% Discount Floor: $${Number(modalData.floor_price).toFixed(2)} USD` : ''
                        }`
                        : ''
                }
            >
                {(modalError || errors?.offered_price) && (
                    <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-950/50 px-4 py-2.5 text-xs text-rose-200">
                        {modalError || errors.offered_price}
                    </div>
                )}

                {loadingOptions && (
                    <div className="py-10 text-center text-sm text-white/60">
                        Generating your 3 bargain prices...
                    </div>
                )}

                {!loadingOptions && modalData && !activeOffer && (
                    <form onSubmit={submitInitialOffer} className="mt-6 space-y-5">
                        <div>
                            <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-white/70 mb-3">
                                <Sparkles className="w-3.5 h-3.5 text-[#C8A96E]" />
                                Pick 1 of 3 Random Offer Prices (Max 10% Off)
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                {(modalData.options || []).map((opt) => {
                                    const active = Number(selectedPrice) === Number(opt.price);
                                    return (
                                        <button
                                            key={opt.price}
                                            type="button"
                                            onClick={() => setSelectedPrice(opt.price)}
                                            className={`rounded-xl p-4 text-center transition cursor-pointer ${
                                                active
                                                    ? 'ltj-glass-prestige ring-1 ring-[#C8A96E]/60 text-[#F6F2EB]'
                                                    : 'ltj-glass-well text-white/80 hover:border-[#C8A96E]/45'
                                            }`}
                                        >
                                            <div className="font-serif text-lg font-semibold text-[#DFC38D]">
                                                ${Number(opt.price).toFixed(2)}
                                            </div>
                                            <div className="font-mono text-[11px] text-emerald-300 mt-1">
                                                {opt.discount_pct}% off
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <GlassButton
                            type="submit"
                            variant="gold"
                            size="lg"
                            disabled={submitting || selectedPrice === null}
                            className="w-full"
                        >
                            {submitting ? 'Sending Offer...' : `Send $${Number(selectedPrice || 0).toFixed(2)} Offer to Seller`}
                        </GlassButton>
                    </form>
                )}

                {!loadingOptions && activeOffer?.status === 'pending' && (
                    <div className="mt-6 rounded-xl border border-amber-500/35 bg-amber-950/30 p-5 space-y-2">
                        <div className="text-xs uppercase tracking-wider text-amber-200">Pending Seller Review</div>
                        <div className="text-2xl font-serif text-[#F6F2EB]">
                            ${Number(activeOffer.offered_price).toFixed(2)} USD
                        </div>
                        <p className="text-xs text-white/60">
                            Attempt #{activeOffer.attempts}. If the seller rejects, you can set a new price right here or from your Dashboard.
                        </p>
                    </div>
                )}

                {!loadingOptions && activeOffer?.status === 'accepted' && (
                    <div className="mt-6 space-y-4">
                        <div className="ltj-glass-emerald rounded-xl p-5 space-y-1.5">
                            <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-emerald-300">
                                <CheckCircle2 className="w-4 h-4" /> Offer Accepted by Seller
                            </div>
                            <div className="text-2xl font-serif text-[#F6F2EB]">
                                ${Number(activeOffer.effective_price).toFixed(2)} USD
                            </div>
                        </div>
                        <GlassButton
                            type="button"
                            variant="emerald"
                            size="lg"
                            disabled={submitting}
                            onClick={() => addBargainToBag(activeOffer.id)}
                            className="w-full"
                        >
                            {submitting ? 'Adding...' : `Add to Bag at $${Number(activeOffer.effective_price).toFixed(2)}`}
                        </GlassButton>
                    </div>
                )}

                {!loadingOptions && activeOffer && ['rejected', 'countered'].includes(activeOffer.status) && (
                    <div className="mt-6 space-y-5">
                        <div
                            className={`rounded-xl border p-4 space-y-1 ${
                                activeOffer.status === 'rejected'
                                    ? 'border-rose-500/35 bg-rose-950/35'
                                    : 'border-sky-500/35 bg-sky-950/35'
                            }`}
                        >
                            <div className="text-xs uppercase tracking-wider text-white/85">
                                {activeOffer.status === 'rejected'
                                    ? `Previous Offer Rejected ($${Number(activeOffer.offered_price).toFixed(2)})`
                                    : `Seller Counter-Offer: $${Number(activeOffer.counter_price).toFixed(2)} USD`}
                            </div>
                            {activeOffer.rejection_reason && (
                                <p className="text-xs text-rose-200">Seller note: {activeOffer.rejection_reason}</p>
                            )}
                        </div>

                        {activeOffer.status === 'countered' && activeOffer.counter_price && (
                            <GlassButton
                                type="button"
                                variant="emerald"
                                size="lg"
                                disabled={submitting}
                                onClick={() => acceptCounterOffer(activeOffer.id)}
                                className="w-full"
                            >
                                Accept Seller Counter (${Number(activeOffer.counter_price).toFixed(2)})
                            </GlassButton>
                        )}

                        <form onSubmit={submitReoffer} className="space-y-3 pt-2 border-t border-white/10">
                            <label className="block text-xs uppercase tracking-wider text-white/65">
                                Set a New Offer Price (${Number(minAllowed).toFixed(2)} – ${Number(maxAllowed).toFixed(2)} USD)
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min={minAllowed}
                                max={maxAllowed}
                                value={customPrice}
                                onChange={(e) => setCustomPrice(e.target.value)}
                                className="w-full rounded-xl ltj-input-glass px-4 py-3 text-lg font-mono font-semibold text-[#DFC38D]"
                                required
                            />
                            <GlassButton
                                type="submit"
                                variant="gold"
                                size="lg"
                                disabled={submitting}
                                className="w-full"
                            >
                                <RefreshCw className="w-3.5 h-3.5" />
                                {submitting ? 'Submitting...' : 'Submit New Price to Seller'}
                            </GlassButton>
                        </form>
                    </div>
                )}
            </GlassModal>
        </AppLayout>
    );
}
