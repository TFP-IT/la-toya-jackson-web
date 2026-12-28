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
                        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-emerald-300 flex items-center gap-2">
                            <Repeat className="w-3.5 h-3.5" /> Circular Archive
                        </span>
                        <h1 className="mt-2 font-serif text-4xl md:text-5xl text-[#F5EFE6]">LTJ Exchange</h1>
                        <p className="mt-2 text-sm text-[#B4ADA2] max-w-2xl leading-relaxed">
                            Verified peer resale, garment swaps, store-credit trade-ins, and repair intake. Facilitated resales carry a <strong className="text-[#F5EFE6]">10% platform commission</strong> held in escrow until verification.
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
                    <div className="inline-flex flex-wrap items-center gap-1.5 rounded-full ltj-glass-well p-1.5">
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
                                    className={`px-4 py-1.5 rounded-full text-[11px] font-medium uppercase tracking-[0.14em] transition ${
                                        active
                                            ? 'ltj-btn-primary font-semibold'
                                            : 'text-[#B4ADA2] hover:text-[#F5EFE6]'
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
                            className="inline-flex items-center gap-1.5 text-xs text-[#E7C888] ltj-btn-glass px-3.5 py-1.5 rounded-full"
                        >
                            Filtered by Product #{filters.product_id} <X className="w-3.5 h-3.5" />
                        </Link>
                    )}
                </div>

                {(errors?.asking_price || errors?.offered_product_id) && (
                    <div className="rounded-xl border border-rose-400/30 bg-rose-950/60 px-4 py-3 text-xs text-rose-200 ltj-toast-slide">
                        {errors.asking_price || errors.offered_product_id}
                    </div>
                )}

                {showForm && (
                    <div className="ltj-modal-enter">
                        <GlassCard variant="elevated" className="p-6 md:p-8">
                            <form onSubmit={submit} className="grid md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs text-[#B4ADA2] mb-1.5">Your Product</label>
                                    <select
                                        value={form.product_id}
                                        onChange={(e) => setForm((p) => ({ ...p, product_id: e.target.value }))}
                                        className="w-full rounded-xl ltj-input-glass px-3.5 py-2.5 text-sm"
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
                                    <label className="block text-xs text-[#B4ADA2] mb-1.5">Listing Type</label>
                                    <select
                                        value={form.listing_type}
                                        onChange={(e) => setForm((p) => ({ ...p, listing_type: e.target.value }))}
                                        className="w-full rounded-xl ltj-input-glass px-3.5 py-2.5 text-sm"
                                    >
                                        <option value="resale">Resale (10% fee)</option>
                                        <option value="swap">Product Swap</option>
                                        <option value="trade_in">Trade-In (LTJ 365 Credit)</option>
                                        <option value="repair">Repair Request</option>
                                    </select>
                                </div>

                                {form.listing_type === 'resale' ? (
                                    <div>
                                        <label className="block text-xs text-[#B4ADA2] mb-1.5">Asking Price (USD)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="1"
                                            value={form.asking_price}
                                            onChange={(e) => setForm((p) => ({ ...p, asking_price: e.target.value }))}
                                            className="w-full rounded-xl ltj-input-glass px-3.5 py-2.5 text-sm"
                                            required
                                        />
                                    </div>
                                ) : (
                                    <div>
                                        <label className="block text-xs text-[#B4ADA2] mb-1.5">
                                            Desired Replacement Product (Optional)
                                        </label>
                                        <select
                                            value={form.target_product_id}
                                            onChange={(e) => setForm((p) => ({ ...p, target_product_id: e.target.value }))}
                                            className="w-full rounded-xl ltj-input-glass px-3.5 py-2.5 text-sm"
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
                                    <label className="block text-xs text-[#B4ADA2] mb-1.5">Condition Grade</label>
                                    <select
                                        value={form.condition_grade}
                                        onChange={(e) => setForm((p) => ({ ...p, condition_grade: e.target.value }))}
                                        className="w-full rounded-xl ltj-input-glass px-3.5 py-2.5 text-sm"
                                    >
                                        <option value="mint">Mint</option>
                                        <option value="excellent">Excellent</option>
                                        <option value="good">Good</option>
                                        <option value="needs_repair">Needs Repair</option>
                                    </select>
                                </div>

                                {form.listing_type === 'trade_in' && selectedProduct && (
                                    <div className="md:col-span-2 ltj-glass-emerald rounded-xl p-3.5 text-xs text-emerald-200 flex items-center justify-between">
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
                                        className="w-full rounded-xl ltj-input-glass px-3.5 py-2.5 text-sm"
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
                            <h2 className="font-serif text-2xl text-[#F5EFE6]">My Exchange Activity</h2>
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
                                            className="rounded-xl ltj-glass-panel p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                                        >
                                            <div>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-200">
                                                        {item.listing_type.replaceAll('_', ' ')}
                                                    </span>
                                                    <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full ltj-glass-well text-[#F5EFE6]">
                                                        {item.status.replaceAll('_', ' ')}
                                                    </span>
                                                    {item.settlement_order?.order_number && (
                                                        <span className="font-mono text-[11px] text-[#E7C888]">
                                                            Order {item.settlement_order.order_number}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-sm font-medium text-[#F5EFE6] mt-1.5">
                                                    {item.product?.name}
                                                    {item.target_product && ` → ${item.target_product.name}`}
                                                    {item.offered_product && ` ⇄ ${item.offered_product.name}`}
                                                </div>
                                                <div className="text-xs text-[#B4ADA2] mt-0.5">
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

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {listings.map((item, idx) => (
                        <MotionReveal key={item.id} delayMs={Math.min(idx * 55, 330)} className="h-full">
                            <GlassCard tilt interactive className="p-6 h-full flex flex-col justify-between">
                                <div className="space-y-4">
                                    <ProductVisualStage
                                        product={item.product}
                                        heightClass="h-36"
                                        badge={item.listing_type.replaceAll('_', ' ')}
                                    />

                                    <div>
                                        <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#B4ADA2] mb-1.5">
                                            <span>{item.status.replaceAll('_', ' ')}</span>
                                            <span>{item.condition_grade}</span>
                                        </div>
                                        <h2 className="font-serif text-xl text-[#F5EFE6]">{item.product?.name}</h2>
                                        <p className="text-xs text-[#E7C888] mt-0.5">Seller: {item.seller?.name}</p>
                                        {item.target_product && (
                                            <p className="mt-2 text-xs text-sky-200 font-medium">
                                                Seeking: {item.target_product.sku} — {item.target_product.name}
                                            </p>
                                        )}
                                        <p className="mt-2.5 text-sm text-[#B4ADA2] leading-relaxed">{item.description}</p>
                                    </div>
                                </div>

                                <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                                    <div>
                                        <span className="font-serif text-xl font-semibold text-[#E7C888]">
                                            {item.listing_type === 'resale' && item.asking_price
                                                ? `$${Number(item.asking_price).toFixed(2)}`
                                                : Number(item.credit_amount) > 0
                                                  ? `$${Number(item.credit_amount).toFixed(2)} Credit`
                                                  : item.listing_type === 'swap'
                                                    ? 'Product Swap'
                                                    : item.listing_type.replaceAll('_', ' ')}
                                        </span>
                                        {item.listing_type === 'resale' && item.asking_price && (
                                            <span className="block font-mono text-[10px] text-[#B4ADA2]">
                                                10% fee: ${(Number(item.asking_price) * 0.1).toFixed(2)}
                                            </span>
                                        )}
                                    </div>

                                    {item.status === 'active' &&
                                    item.listing_type === 'resale' &&
                                    auth?.user?.id !== item.seller_id ? (
                                        <GlassButton type="button" variant="primary" size="sm" onClick={() => buyEscrow(item.id)}>
                                            <ShieldCheck className="w-3.5 h-3.5" /> Buy Escrow
                                        </GlassButton>
                                    ) : item.status === 'active' &&
                                      item.listing_type === 'swap' &&
                                      auth?.user?.id !== item.seller_id ? (
                                        <GlassButton
                                            type="button"
                                            variant="emerald"
                                            size="sm"
                                            onClick={() => openSwapProposal(item)}
                                        >
                                            <ArrowLeftRight className="w-3.5 h-3.5" /> Propose Swap
                                        </GlassButton>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 text-xs text-emerald-300 font-mono">
                                            <ShieldCheck className="w-4 h-4" /> Protected
                                        </span>
                                    )}
                                </div>
                            </GlassCard>
                        </MotionReveal>
                    ))}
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
                            <label className="block text-xs text-[#B4ADA2] mb-1.5">Your Product to Swap</label>
                            <select
                                value={swapProposal.offered_product_id}
                                onChange={(e) =>
                                    setSwapProposal((p) => ({ ...p, offered_product_id: e.target.value }))
                                }
                                disabled={Boolean(swapTargetListing.target_product_id)}
                                className="w-full rounded-xl ltj-input-glass px-3.5 py-2.5 text-sm disabled:opacity-75"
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
                            <label className="block text-xs text-[#B4ADA2] mb-1.5">Your Garment Condition</label>
                            <select
                                value={swapProposal.condition_grade}
                                onChange={(e) =>
                                    setSwapProposal((p) => ({ ...p, condition_grade: e.target.value }))
                                }
                                className="w-full rounded-xl ltj-input-glass px-3.5 py-2.5 text-sm"
                            >
                                <option value="mint">Mint</option>
                                <option value="excellent">Excellent</option>
                                <option value="good">Good</option>
                                <option value="needs_repair">Needs Repair</option>
                            </select>
                        </div>

                        <div className="ltj-glass-well rounded-xl p-3.5 text-xs text-[#B4ADA2] flex justify-between">
                            <span>Price Difference Adjustment</span>
                            <span className="font-mono font-semibold text-[#F5EFE6]">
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
                            className="w-full rounded-xl ltj-input-glass px-3.5 py-2.5 text-sm"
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
