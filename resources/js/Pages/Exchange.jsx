import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import GlassModal from '@/Components/ui/GlassModal';
import MotionReveal from '@/Components/ui/MotionReveal';
import ProductVisualStage from '@/Components/ui/ProductVisualStage';
import { ArrowLeftRight, Check, Plus, Repeat, ShieldCheck, X } from 'lucide-react';

const CONDITION_MULTIPLIERS = {
    mint: 1.0,
    excellent: 0.85,
    good: 0.7,
    needs_repair: 0.4,
};

export default function Exchange({ listings = [], myListings = [], products = [], filters = {} }) {
    const { auth, errors } = usePage().props;
    const [showForm, setShowForm] = useState(false);
    const [swapTargetListing, setSwapTargetListing] = useState(null);
    const [swapProposal, setSwapProposal] = useState({
        offered_product_id: '',
        condition_grade: 'mint',
        exchange_reason: '',
    });

    const initialProductId =
        filters?.product_id && products.some((p) => p.id === filters.product_id)
            ? filters.product_id
            : products[0]?.id || '';

    const [form, setForm] = useState({
        product_id: initialProductId,
        listing_type: 'resale',
        target_product_id: '',
        asking_price: '',
        condition_grade: 'mint',
        description: '',
    });

    const typeTabs = [
        { key: 'all', label: 'All Exchange' },
        { key: 'resale', label: 'Resale' },
        { key: 'swap', label: 'Swap' },
        { key: 'trade_in', label: 'Trade-In' },
        { key: 'repair', label: 'Repair' },
    ];

    const selectedProduct = products.find((p) => String(p.id) === String(form.product_id));
    const estimatedCredit = selectedProduct
        ? (
              Number(selectedProduct.base_price) *
              (Number(selectedProduct.exchange_credit_pct ?? 70) / 100) *
              (CONDITION_MULTIPLIERS[form.condition_grade] ?? 0.7)
          ).toFixed(2)
        : '0.00';

    const submit = (e) => {
        e.preventDefault();
        if (!auth?.user) {
            router.visit('/login');
            return;
        }
        router.post(
            '/exchange',
            {
                ...form,
                target_product_id: form.target_product_id || null,
                asking_price: form.listing_type === 'resale' ? form.asking_price : null,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setShowForm(false);
                    setForm((p) => ({ ...p, asking_price: '', target_product_id: '', description: '' }));
                },
            }
        );
    };

    const buyEscrow = (listingId) => {
        if (!auth?.user) {
            router.visit('/login');
            return;
        }
        router.post(`/exchange/${listingId}/purchase`, {}, { preserveScroll: true });
    };

    const openSwapProposal = (listing) => {
        if (!auth?.user) {
            router.visit('/login');
            return;
        }

        const defaultOfferedId =
            listing.target_product_id || products.find((p) => p.id !== listing.product_id)?.id || '';
        setSwapTargetListing(listing);
        setSwapProposal({
            offered_product_id: defaultOfferedId,
            condition_grade: 'mint',
            exchange_reason: '',
        });
    };

    const submitSwapProposal = (e) => {
        e.preventDefault();
        if (!swapTargetListing) return;

        router.post(`/exchange/${swapTargetListing.id}/propose-swap`, swapProposal, {
            preserveScroll: true,
            onSuccess: () => setSwapTargetListing(null),
        });
    };

    const respondToSwap = (listingId, decision) => {
        router.patch(`/exchange/${listingId}/respond-swap`, { decision }, { preserveScroll: true });
    };

    const offeredSwapProduct = products.find((p) => String(p.id) === String(swapProposal.offered_product_id));
    const swapDiff =
        swapTargetListing && offeredSwapProduct
            ? Number(swapTargetListing.product?.base_price || 0) - Number(offeredSwapProduct.base_price || 0)
            : 0;

    return (
        <AppLayout>
            <Head title="LTJ Exchange" />

            <div className="max-w-7xl mx-auto px-6 py-16 space-y-10">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-emerald-800 font-semibold flex items-center gap-2">
                            <Repeat className="w-3.5 h-3.5" /> Circular Archive
                        </span>
                        <h1 className="mt-2 font-serif text-4xl md:text-5xl ltj-ink">LTJ Exchange</h1>
                        <p className="mt-2 text-sm ltj-muted max-w-2xl leading-relaxed">
                            Verified peer resale, garment swaps, store-credit trade-ins, and repair intake. Facilitated resales carry a <strong className="ltj-ink">10% platform commission</strong> held in escrow until verification.
                        </p>
                    </div>
                    <GlassButton
                        type="button"
                        variant={showForm ? 'glass' : 'primary'}
                        onClick={() => (auth?.user ? setShowForm(!showForm) : router.visit('/login'))}
                    >
                        {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                        {showForm ? 'Close Form' : 'List or Trade-In Item'}
                    </GlassButton>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-5 border-b border-[#383115]/15 pb-3">
                        {typeTabs.map((tab) => {
                            const href =
                                tab.key === 'all'
                                    ? filters.product_id
                                        ? `/exchange?product_id=${filters.product_id}`
                                        : '/exchange'
                                    : `/exchange?type=${tab.key}${filters.product_id ? `&product_id=${filters.product_id}` : ''}`;
                            const active = (filters.type || 'all') === tab.key;
                            return (
                                <Link
                                    key={tab.key}
                                    href={href}
                                    className={`pb-1.5 -mb-3.5 text-[11px] font-medium uppercase tracking-[0.15em] border-b transition ${
                                        active
                                            ? 'border-[#383115] ltj-ink font-semibold'
                                            : 'border-transparent ltj-muted hover:ltj-ink'
                                    }`}
                                >
                                    {tab.label}
                                </Link>
                            );
                        })}
                    </div>

                    {filters.product_id && (
                        <Link
                            href="/exchange"
                            className="inline-flex items-center gap-1.5 text-xs ltj-gold-ink ltj-btn-glass px-3.5 py-1.5 rounded-sm"
                        >
                            Filtered by Product #{filters.product_id} <X className="w-3.5 h-3.5" />
                        </Link>
                    )}
                </div>

                {(errors?.asking_price || errors?.offered_product_id) && (
                    <div className="rounded-sm ltj-badge-rose px-4 py-3 text-xs ltj-toast-slide">
                        {errors.asking_price || errors.offered_product_id}
                    </div>
                )}

                {showForm && (
                    <div className="ltj-modal-enter">
                        <GlassCard variant="elevated" className="p-6 md:p-8">
                            <form onSubmit={submit} className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs ltj-muted mb-1.5">Your Product</label>
                                    <select
                                        value={form.product_id}
                                        onChange={(e) => setForm((p) => ({ ...p, product_id: e.target.value }))}
                                        className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-sm"
                                        required
                                    >
                                        {products.map((prod) => (
                                            <option key={prod.id} value={prod.id}>
                                                {prod.sku} — {prod.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs ltj-muted mb-1.5">Listing Type</label>
                                    <select
                                        value={form.listing_type}
                                        onChange={(e) => setForm((p) => ({ ...p, listing_type: e.target.value }))}
                                        className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-sm"
                                    >
                                        <option value="resale">Resale (10% fee)</option>
                                        <option value="swap">Product Swap</option>
                                        <option value="trade_in">Trade-In (LTJ 365 Credit)</option>
                                        <option value="repair">Repair Request</option>
                                    </select>
                                </div>

                                {form.listing_type === 'resale' ? (
                                    <div>
                                        <label className="block text-xs ltj-muted mb-1.5">Asking Price (USD)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="1"
                                            value={form.asking_price}
                                            onChange={(e) => setForm((p) => ({ ...p, asking_price: e.target.value }))}
                                            className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-sm"
                                            required
                                        />
                                    </div>
                                ) : (
                                    <div>
                                        <label className="block text-xs ltj-muted mb-1.5">
                                            Desired Replacement Product (Optional)
                                        </label>
                                        <select
                                            value={form.target_product_id}
                                            onChange={(e) => setForm((p) => ({ ...p, target_product_id: e.target.value }))}
                                            className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-sm"
                                        >
                                            <option value="">Open / Store Credit Only</option>
                                            {products
                                                .filter((prod) => String(prod.id) !== String(form.product_id))
                                                .map((prod) => (
                                                    <option key={prod.id} value={prod.id}>
                                                        {prod.sku} — {prod.name} (${Number(prod.base_price).toFixed(2)})
                                                    </option>
                                                ))}
                                        </select>
                                    </div>
                                )}

                                <div>
                                    <label className="block text-xs ltj-muted mb-1.5">Condition Grade</label>
                                    <select
                                        value={form.condition_grade}
                                        onChange={(e) => setForm((p) => ({ ...p, condition_grade: e.target.value }))}
                                        className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-sm"
                                    >
                                        <option value="mint">Mint</option>
                                        <option value="excellent">Excellent</option>
                                        <option value="good">Good</option>
                                        <option value="needs_repair">Needs Repair</option>
                                    </select>
                                </div>

                                {form.listing_type === 'trade_in' && selectedProduct && (
                                    <div className="md:col-span-2 ltj-badge-emerald rounded-sm p-3.5 text-xs flex items-center justify-between">
                                        <span>
                                            Trade-In Valuation ({selectedProduct.exchange_credit_pct}% ceiling adjusted for condition)
                                        </span>
                                        <span className="font-mono text-sm font-semibold">
                                            ${estimatedCredit} LTJ 365 Credit
                                        </span>
                                    </div>
                                )}

                                <div className="md:col-span-2">
                                    <textarea
                                        rows={2}
                                        value={form.description}
                                        onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                                        placeholder="Describe garment condition, accessories, or Passport status..."
                                        className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-sm"
                                    />
                                </div>
                                <div className="md:col-span-2 flex justify-end">
                                    <GlassButton type="submit" variant="primary">
                                        Publish Listing
                                    </GlassButton>
                                </div>
                            </form>
                        </GlassCard>
                    </div>
                )}

                {auth?.user && myListings.length > 0 && (
                    <MotionReveal>
                        <GlassCard variant="prestige" className="p-6 md:p-7 space-y-4">
                            <h2 className="font-serif text-2xl ltj-ink">My Exchange Activity</h2>
                            <div className="space-y-3">
                                {myListings.map((item) => {
                                    const canRespondSwap =
                                        item.listing_type === 'swap' &&
                                        item.status === 'pending_review' &&
                                        item.seller_id === auth.user.id &&
                                        item.counterparty_id;

                                    return (
                                        <div
                                            key={item.id}
                                            className="rounded-sm ltj-glass-panel p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                                        >
                                            <div>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-sm ltj-badge-emerald">
                                                        {item.listing_type.replaceAll('_', ' ')}
                                                    </span>
                                                    <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-sm ltj-glass-well ltj-ink">
                                                        {item.status.replaceAll('_', ' ')}
                                                    </span>
                                                    {item.settlement_order?.order_number && (
                                                        <span className="font-mono text-[11px] ltj-gold-ink">
                                                            Order {item.settlement_order.order_number}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-sm font-medium ltj-ink mt-1.5">
                                                    {item.product?.name}
                                                    {item.target_product && ` → ${item.target_product.name}`}
                                                    {item.offered_product && ` ⇄ ${item.offered_product.name}`}
                                                </div>
                                                <div className="text-xs ltj-muted mt-0.5">
                                                    {Number(item.credit_amount) > 0 &&
                                                        `Credit: $${Number(item.credit_amount).toFixed(2)} LTJ 365 Credit · `}
                                                    {Number(item.price_difference) !== 0 &&
                                                        `Diff: ${Number(item.price_difference) > 0 ? '+' : ''}$${Number(
                                                            item.price_difference
                                                        ).toFixed(2)} · `}
                                                    {item.counterparty
                                                        ? `Counterparty: ${item.counterparty.name}`
                                                        : `Condition: ${item.condition_grade}`}
                                                </div>
                                            </div>

                                            {canRespondSwap && (
                                                <div className="flex items-center gap-2">
                                                    <GlassButton
                                                        type="button"
                                                        variant="emerald"
                                                        size="sm"
                                                        onClick={() => respondToSwap(item.id, 'accept')}
                                                    >
                                                        <Check className="w-3.5 h-3.5" /> Accept Swap
                                                    </GlassButton>
                                                    <GlassButton
                                                        type="button"
                                                        variant="danger"
                                                        size="sm"
                                                        onClick={() => respondToSwap(item.id, 'reject')}
                                                    >
                                                        Decline
                                                    </GlassButton>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </GlassCard>
                    </MotionReveal>
                )}

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12">
                    {listings.map((item) => {
                        const gallery = Array.isArray(item.product?.gallery_urls)
                            ? item.product.gallery_urls
                            : [];
                        const primaryImg = gallery[0] || item.product?.thumbnail_url || item.product?.image_url || null;
                        const alternateImg = gallery.length > 1 ? gallery[1] : null;
                        const productHref = item.product?.slug ? `/products/${item.product.slug}` : null;

                        return (
                            <article key={item.id} className="group flex flex-col h-full">
                                {/* Unboxed 4:5 Studio Image Frame with Hover 2nd Angle */}
                                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm bg-[#EFE6DC]">
                                    {productHref ? (
                                        <Link href={productHref} className="block w-full h-full">
                                            {primaryImg && (
                                                <>
                                                    <img
                                                        src={primaryImg}
                                                        alt={item.product?.name || 'Exchange garment'}
                                                        loading="lazy"
                                                        className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-500 ${
                                                            alternateImg
                                                                ? 'group-hover:opacity-0'
                                                                : 'group-hover:scale-[1.03]'
                                                        }`}
                                                    />
                                                    {alternateImg && (
                                                        <img
                                                            src={alternateImg}
                                                            alt={`${item.product?.name || 'Exchange garment'} alternate view`}
                                                            loading="lazy"
                                                            className="absolute inset-0 w-full h-full object-cover object-center opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                                                        />
                                                    )}
                                                </>
                                            )}
                                        </Link>
                                    ) : (
                                        primaryImg && (
                                            <img
                                                src={primaryImg}
                                                alt={item.product?.name || 'Exchange garment'}
                                                loading="lazy"
                                                className="w-full h-full object-cover object-center"
                                            />
                                        )
                                    )}

                                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-sm bg-[#383115]/86 text-[#FAF5E4] text-[10px] uppercase tracking-[0.16em]">
                                        {item.listing_type.replaceAll('_', ' ')}
                                    </span>

                                    <span className="absolute top-3 right-3 px-2 py-0.5 rounded-sm bg-white/88 text-[#2C2611] text-[10px] font-mono uppercase">
                                        {item.condition_grade}
                                    </span>
                                </div>

                                {/* Clean Unboxed Editorial Details */}
                                <div className="pt-4 flex-1 flex flex-col justify-between gap-4">
                                    <div>
                                        <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.16em]">
                                            <span className="ltj-gold-ink font-medium truncate">
                                                {item.seller?.name || 'LTJ Member'}
                                            </span>
                                            <span className="ltj-muted shrink-0">
                                                {item.status.replaceAll('_', ' ')}
                                            </span>
                                        </div>

                                        {productHref ? (
                                            <Link href={productHref} className="block mt-1">
                                                <h2 className="font-serif text-xl ltj-ink group-hover:underline underline-offset-4 leading-snug truncate">
                                                    {item.product?.name}
                                                </h2>
                                            </Link>
                                        ) : (
                                            <h2 className="font-serif text-xl ltj-ink mt-1 leading-snug truncate">
                                                {item.product?.name}
                                            </h2>
                                        )}

                                        {item.target_product && (
                                            <p className="mt-1.5 text-xs text-sky-800 font-medium line-clamp-1">
                                                Seeking: {item.target_product.sku} — {item.target_product.name}
                                            </p>
                                        )}
                                        <p className="mt-1.5 text-xs ltj-muted line-clamp-2 leading-relaxed">
                                            {item.description}
                                        </p>
                                    </div>

                                    <div className="pt-3 border-t border-[#383115]/14 flex items-center justify-between gap-3">
                                        <div>
                                            <span className="text-base font-medium ltj-ink tabular-nums">
                                                {item.listing_type === 'resale' && item.asking_price
                                                    ? `$${Number(item.asking_price).toFixed(2)}`
                                                    : Number(item.credit_amount) > 0
                                                      ? `$${Number(item.credit_amount).toFixed(2)} Credit`
                                                      : item.listing_type === 'swap'
                                                        ? 'Product Swap'
                                                        : item.listing_type.replaceAll('_', ' ')}
                                            </span>
                                            {item.listing_type === 'resale' && item.asking_price && (
                                                <span className="block text-[10px] ltj-muted tabular-nums">
                                                    10% fee: ${(Number(item.asking_price) * 0.1).toFixed(2)}
                                                </span>
                                            )}
                                        </div>

                                        {item.status === 'active' &&
                                        item.listing_type === 'resale' &&
                                        auth?.user?.id !== item.seller_id ? (
                                            <button
                                                type="button"
                                                onClick={() => buyEscrow(item.id)}
                                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-[#383115] text-[#FAF5E4] text-[11px] uppercase tracking-[0.14em] font-medium hover:bg-[#4F451D] transition cursor-pointer whitespace-nowrap"
                                            >
                                                <ShieldCheck className="w-3.5 h-3.5" /> Buy Escrow
                                            </button>
                                        ) : item.status === 'active' &&
                                          item.listing_type === 'swap' &&
                                          auth?.user?.id !== item.seller_id ? (
                                            <button
                                                type="button"
                                                onClick={() => openSwapProposal(item)}
                                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-emerald-800 text-white text-[11px] uppercase tracking-[0.14em] font-medium hover:bg-emerald-900 transition cursor-pointer whitespace-nowrap"
                                            >
                                                <ArrowLeftRight className="w-3.5 h-3.5" /> Propose Swap
                                            </button>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 text-xs text-emerald-800 font-medium">
                                                <ShieldCheck className="w-3.5 h-3.5" /> Protected
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>

            <GlassModal
                open={Boolean(swapTargetListing)}
                onClose={() => setSwapTargetListing(null)}
                badge="Propose Product Swap"
                badgeIcon={ArrowLeftRight}
                badgeTone="emerald"
                title={swapTargetListing?.product?.name}
                subtitle={
                    swapTargetListing
                        ? `Seller: ${swapTargetListing.seller?.name} · List $${Number(
                              swapTargetListing.product?.base_price || 0
                          ).toFixed(2)}`
                        : ''
                }
            >
                {swapTargetListing && (
                    <form onSubmit={submitSwapProposal} className="mt-5 space-y-4">
                        <div>
                            <label className="block text-xs ltj-muted mb-1.5">Your Product to Swap</label>
                            <select
                                value={swapProposal.offered_product_id}
                                onChange={(e) =>
                                    setSwapProposal((p) => ({ ...p, offered_product_id: e.target.value }))
                                }
                                disabled={Boolean(swapTargetListing.target_product_id)}
                                className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-sm disabled:opacity-75"
                                required
                            >
                                {products.map((prod) => (
                                    <option key={prod.id} value={prod.id}>
                                        {prod.sku} — {prod.name} (${Number(prod.base_price).toFixed(2)})
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs ltj-muted mb-1.5">Your Garment Condition</label>
                            <select
                                value={swapProposal.condition_grade}
                                onChange={(e) =>
                                    setSwapProposal((p) => ({ ...p, condition_grade: e.target.value }))
                                }
                                className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-sm"
                            >
                                <option value="mint">Mint</option>
                                <option value="excellent">Excellent</option>
                                <option value="good">Good</option>
                                <option value="needs_repair">Needs Repair</option>
                            </select>
                        </div>

                        <div className="ltj-glass-well rounded-sm p-3.5 text-xs ltj-muted flex justify-between">
                            <span>Price Difference Adjustment</span>
                            <span className="font-mono font-semibold ltj-ink">
                                {swapDiff > 0
                                    ? `+$${swapDiff.toFixed(2)} upgrade payable in escrow`
                                    : swapDiff < 0
                                      ? `Your item is $${Math.abs(swapDiff).toFixed(2)} higher (even swap)`
                                      : 'Even swap ($0.00 difference)'}
                            </span>
                        </div>

                        <input
                            type="text"
                            value={swapProposal.exchange_reason}
                            onChange={(e) =>
                                setSwapProposal((p) => ({ ...p, exchange_reason: e.target.value }))
                            }
                            placeholder="Note for seller (optional)..."
                            className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-sm"
                        />

                        <GlassButton type="submit" variant="primary" size="lg" className="w-full">
                            Send Swap Proposal
                        </GlassButton>
                    </form>
                )}
            </GlassModal>
        </AppLayout>
    );
}
