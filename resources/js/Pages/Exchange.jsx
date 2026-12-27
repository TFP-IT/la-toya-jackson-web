import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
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

    const initialProductId = filters?.product_id && products.some((p) => p.id === filters.product_id)
        ? filters.product_id
        : (products[0]?.id || '');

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
            ((Number(selectedProduct.exchange_credit_pct ?? 70)) / 100) *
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

        const defaultOfferedId = listing.target_product_id || products.find((p) => p.id !== listing.product_id)?.id || '';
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
    const swapDiff = swapTargetListing && offeredSwapProduct
        ? Number(swapTargetListing.product?.base_price || 0) - Number(offeredSwapProduct.base_price || 0)
        : 0;

    return (
        <AppLayout>
            <Head title="LTJ Exchange — Circular Fashion" />

            <div className="max-w-7xl mx-auto px-6 py-16 space-y-10">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <span className="text-xs uppercase tracking-[0.22em] text-emerald-300 flex items-center gap-2">
                            <Repeat className="w-3.5 h-3.5" /> Fashion Never Dies
                        </span>
                        <h1 className="mt-2 font-serif text-4xl text-[#F6F2EB]">LTJ Circular Exchange</h1>
                        <p className="mt-2 text-sm text-white/60 max-w-2xl">
                            Verified resale, product swaps, store-credit trade-ins, and repair marketplace. Facilitated resales carry a <strong className="text-[#C8A96E]">10% platform commission</strong> with escrow protection.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => (auth?.user ? setShowForm(!showForm) : router.visit('/login'))}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#C8A96E] text-[#0A0A0B] text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
                    >
                        {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                        {showForm ? 'Close Form' : 'List or Trade-In Item'}
                    </button>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-2">
                        {typeTabs.map((tab) => {
                            const href = tab.key === 'all'
                                ? (filters.product_id ? `/exchange?product_id=${filters.product_id}` : '/exchange')
                                : `/exchange?type=${tab.key}${filters.product_id ? `&product_id=${filters.product_id}` : ''}`;
                            const active = (filters.type || 'all') === tab.key;
                            return (
                                <Link
                                    key={tab.key}
                                    href={href}
                                    className={`px-4 py-1.5 rounded-full text-xs uppercase tracking-[0.16em] border transition ${
                                        active
                                            ? 'bg-[#C8A96E] text-[#0A0A0B] border-[#C8A96E] font-semibold'
                                            : 'border-white/15 text-white/70 hover:border-[#C8A96E]/60 hover:text-[#C8A96E]'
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
                            className="inline-flex items-center gap-1.5 text-xs text-[#C8A96E] border border-[#C8A96E]/35 px-3 py-1.5 rounded-full hover:bg-[#C8A96E]/10"
                        >
                            Filtered by Product #{filters.product_id} <X className="w-3.5 h-3.5" />
                        </Link>
                    )}
                </div>

                {(errors?.asking_price || errors?.offered_product_id) && (
                    <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
                        {errors.asking_price || errors.offered_product_id}
                    </div>
                )}

                {showForm && (
                    <form onSubmit={submit} className="rounded-2xl border border-[#C8A96E]/35 bg-white/[0.03] p-6 grid md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs text-white/60 mb-1">Your Product</label>
                            <select
                                value={form.product_id}
                                onChange={(e) => setForm((p) => ({ ...p, product_id: e.target.value }))}
                                className="w-full rounded-xl bg-[#0A0A0B] border border-white/15 px-3 py-2.5 text-sm text-white"
                                required
                            >
                                {products.map((prod) => (
                                    <option key={prod.id} value={prod.id}>{prod.sku} — {prod.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs text-white/60 mb-1">Listing Type</label>
                            <select
                                value={form.listing_type}
                                onChange={(e) => setForm((p) => ({ ...p, listing_type: e.target.value }))}
                                className="w-full rounded-xl bg-[#0A0A0B] border border-white/15 px-3 py-2.5 text-sm text-white"
                            >
                                <option value="resale">Resale (10% fee)</option>
                                <option value="swap">Product Swap</option>
                                <option value="trade_in">Trade-In (LTJ 365 Credit)</option>
                                <option value="repair">Repair Request</option>
                            </select>
                        </div>

                        {form.listing_type === 'resale' ? (
                            <div>
                                <label className="block text-xs text-white/60 mb-1">Asking Price (USD)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="1"
                                    value={form.asking_price}
                                    onChange={(e) => setForm((p) => ({ ...p, asking_price: e.target.value }))}
                                    className="w-full rounded-xl bg-[#0A0A0B] border border-white/15 px-3 py-2.5 text-sm text-white"
                                    required
                                />
                            </div>
                        ) : (
                            <div>
                                <label className="block text-xs text-white/60 mb-1">Desired Replacement Product (Optional)</label>
                                <select
                                    value={form.target_product_id}
                                    onChange={(e) => setForm((p) => ({ ...p, target_product_id: e.target.value }))}
                                    className="w-full rounded-xl bg-[#0A0A0B] border border-white/15 px-3 py-2.5 text-sm text-white"
                                >
                                    <option value="">Open / Store Credit Only</option>
                                    {products.filter((prod) => String(prod.id) !== String(form.product_id)).map((prod) => (
                                        <option key={prod.id} value={prod.id}>
                                            {prod.sku} — {prod.name} (${Number(prod.base_price).toFixed(2)})
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div>
                            <label className="block text-xs text-white/60 mb-1">Condition Grade</label>
                            <select
                                value={form.condition_grade}
                                onChange={(e) => setForm((p) => ({ ...p, condition_grade: e.target.value }))}
                                className="w-full rounded-xl bg-[#0A0A0B] border border-white/15 px-3 py-2.5 text-sm text-white"
                            >
                                <option value="mint">Mint</option>
                                <option value="excellent">Excellent</option>
                                <option value="good">Good</option>
                                <option value="needs_repair">Needs Repair</option>
                            </select>
                        </div>

                        {form.listing_type === 'trade_in' && selectedProduct && (
                            <div className="md:col-span-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-200 flex items-center justify-between">
                                <span>Trade-In Valuation ({selectedProduct.exchange_credit_pct}% ceiling adjusted for condition)</span>
                                <span className="text-sm font-semibold">${estimatedCredit} LTJ 365 Credit</span>
                            </div>
                        )}

                        <div className="md:col-span-2">
                            <textarea
                                rows={2}
                                value={form.description}
                                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                                placeholder="Describe garment condition, accessories, or Passport status..."
                                className="w-full rounded-xl bg-[#0A0A0B] border border-white/15 px-3 py-2.5 text-sm text-white"
                            />
                        </div>
                        <div className="md:col-span-2 flex justify-end">
                            <button type="submit" className="px-6 py-2.5 rounded-full bg-[#C8A96E] text-[#0A0A0B] text-xs font-semibold uppercase tracking-wider cursor-pointer">
                                Publish Listing
                            </button>
                        </div>
                    </form>
                )}

                {/* User's Active Exchange Requests & Incoming Swap Proposals */}
                {auth?.user && myListings.length > 0 && (
                    <section className="rounded-2xl border border-[#C8A96E]/30 bg-white/[0.02] p-6 space-y-4">
                        <h2 className="font-serif text-2xl text-[#F6F2EB]">My Exchange Activity & Proposals</h2>
                        <div className="space-y-3">
                            {myListings.map((item) => {
                                const canRespondSwap = item.listing_type === 'swap'
                                    && item.status === 'pending_review'
                                    && item.seller_id === auth.user.id
                                    && item.counterparty_id;

                                return (
                                    <div key={item.id} className="rounded-xl border border-white/10 bg-[#0A0A0B] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                        <div>
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-200">
                                                    {item.listing_type.replaceAll('_', ' ')}
                                                </span>
                                                <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-white/80">
                                                    {item.status.replaceAll('_', ' ')}
                                                </span>
                                                {item.settlement_order?.order_number && (
                                                    <span className="font-mono text-[11px] text-[#C8A96E]">
                                                        Order {item.settlement_order.order_number}
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-sm font-medium text-[#F6F2EB] mt-1">
                                                {item.product?.name}
                                                {item.target_product && ` → ${item.target_product.name}`}
                                                {item.offered_product && ` ⇄ ${item.offered_product.name}`}
                                            </div>
                                            <div className="text-xs text-white/55 mt-0.5">
                                                {Number(item.credit_amount) > 0 && `Credit: $${Number(item.credit_amount).toFixed(2)} LTJ 365 Credit · `}
                                                {Number(item.price_difference) !== 0 && `Diff: ${Number(item.price_difference) > 0 ? '+' : ''}$${Number(item.price_difference).toFixed(2)} · `}
                                                {item.counterparty ? `Counterparty: ${item.counterparty.name}` : `Condition: ${item.condition_grade}`}
                                            </div>
                                        </div>

                                        {canRespondSwap && (
                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => respondToSwap(item.id, 'accept')}
                                                    className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-emerald-400 text-[#0A0A0B] text-xs font-semibold cursor-pointer"
                                                >
                                                    <Check className="w-3.5 h-3.5" /> Accept Swap
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => respondToSwap(item.id, 'reject')}
                                                    className="px-4 py-1.5 rounded-full border border-rose-500/40 text-rose-300 text-xs font-semibold cursor-pointer"
                                                >
                                                    Decline
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {listings.map((item) => (
                        <div key={item.id} className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 flex flex-col justify-between">
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-[10px] uppercase tracking-[0.18em] px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-200">
                                        {item.listing_type.replaceAll('_', ' ')}
                                    </span>
                                    <span className="text-[10px] uppercase tracking-wider text-white/50">
                                        {item.status.replaceAll('_', ' ')} · {item.condition_grade}
                                    </span>
                                </div>
                                <h2 className="font-serif text-xl text-[#F6F2EB]">{item.product?.name}</h2>
                                <p className="text-xs text-[#C8A96E]/80 mt-0.5">{item.product?.sku} · Seller: {item.seller?.name}</p>
                                {item.target_product && (
                                    <p className="mt-2 text-xs text-sky-300">
                                        Seeking: {item.target_product.sku} — {item.target_product.name}
                                    </p>
                                )}
                                <p className="mt-3 text-sm text-white/60">{item.description}</p>
                            </div>

                            <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                                <div>
                                    <span className="text-xl font-semibold text-[#F6F2EB]">
                                        {item.listing_type === 'resale' && item.asking_price
                                            ? `$${Number(item.asking_price).toFixed(2)}`
                                            : (Number(item.credit_amount) > 0
                                                ? `$${Number(item.credit_amount).toFixed(2)} Credit`
                                                : (item.listing_type === 'swap' ? 'Product Swap' : item.listing_type.replaceAll('_', ' ')))}
                                    </span>
                                    {item.listing_type === 'resale' && item.asking_price && (
                                        <span className="block text-[10px] text-white/45">
                                            10% fee: ${(Number(item.asking_price) * 0.1).toFixed(2)}
                                        </span>
                                    )}
                                </div>

                                {item.status === 'active' && item.listing_type === 'resale' && auth?.user?.id !== item.seller_id ? (
                                    <button
                                        type="button"
                                        onClick={() => buyEscrow(item.id)}
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#C8A96E] text-[#0A0A0B] text-xs font-semibold cursor-pointer"
                                    >
                                        <ShieldCheck className="w-3.5 h-3.5" /> Buy Escrow
                                    </button>
                                ) : item.status === 'active' && item.listing_type === 'swap' && auth?.user?.id !== item.seller_id ? (
                                    <button
                                        type="button"
                                        onClick={() => openSwapProposal(item)}
                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-400 text-[#0A0A0B] text-xs font-semibold cursor-pointer"
                                    >
                                        <ArrowLeftRight className="w-3.5 h-3.5" /> Propose Swap
                                    </button>
                                ) : (
                                    <span className="inline-flex items-center gap-1 text-xs text-emerald-300">
                                        <ShieldCheck className="w-4 h-4" /> Escrow
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Swap Proposal Modal */}
            {swapTargetListing && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-6">
                    <div className="w-full max-w-lg rounded-2xl border border-[#C8A96E]/40 bg-[#0D0D10] p-7 relative">
                        <button
                            type="button"
                            onClick={() => setSwapTargetListing(null)}
                            className="absolute top-4 right-4 text-white/40 hover:text-white cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-emerald-300 mb-2">
                            <ArrowLeftRight className="w-3.5 h-3.5" /> Propose Product Swap
                        </div>
                        <h3 className="font-serif text-2xl text-[#F6F2EB]">{swapTargetListing.product?.name}</h3>
                        <p className="text-xs text-white/50 mt-1">
                            Seller: {swapTargetListing.seller?.name} · List ${Number(swapTargetListing.product?.base_price || 0).toFixed(2)}
                        </p>

                        <form onSubmit={submitSwapProposal} className="mt-5 space-y-4">
                            <div>
                                <label className="block text-xs text-white/60 mb-1">Your Product to Swap</label>
                                <select
                                    value={swapProposal.offered_product_id}
                                    onChange={(e) => setSwapProposal((p) => ({ ...p, offered_product_id: e.target.value }))}
                                    disabled={Boolean(swapTargetListing.target_product_id)}
                                    className="w-full rounded-xl bg-[#0A0A0B] border border-white/15 px-3 py-2.5 text-sm text-white disabled:opacity-75"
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
                                <label className="block text-xs text-white/60 mb-1">Your Garment Condition</label>
                                <select
                                    value={swapProposal.condition_grade}
                                    onChange={(e) => setSwapProposal((p) => ({ ...p, condition_grade: e.target.value }))}
                                    className="w-full rounded-xl bg-[#0A0A0B] border border-white/15 px-3 py-2.5 text-sm text-white"
                                >
                                    <option value="mint">Mint</option>
                                    <option value="excellent">Excellent</option>
                                    <option value="good">Good</option>
                                    <option value="needs_repair">Needs Repair</option>
                                </select>
                            </div>

                            <div className="rounded-xl border border-white/10 bg-[#0A0A0B] p-3.5 text-xs text-white/75 flex justify-between">
                                <span>Price Difference Adjustment</span>
                                <span className="font-semibold text-[#C8A96E]">
                                    {swapDiff > 0
                                        ? `+$${swapDiff.toFixed(2)} upgrade payable in escrow`
                                        : (swapDiff < 0
                                            ? `Your item is $${Math.abs(swapDiff).toFixed(2)} higher (even swap)`
                                            : 'Even swap ($0.00 difference)')}
                                </span>
                            </div>

                            <input
                                type="text"
                                value={swapProposal.exchange_reason}
                                onChange={(e) => setSwapProposal((p) => ({ ...p, exchange_reason: e.target.value }))}
                                placeholder="Note for seller (optional)..."
                                className="w-full rounded-xl bg-[#0A0A0B] border border-white/15 px-3 py-2.5 text-sm text-white"
                            />

                            <button
                                type="submit"
                                className="w-full py-3 rounded-full bg-[#C8A96E] text-[#0A0A0B] text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer"
                            >
                                Send Swap Proposal
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
