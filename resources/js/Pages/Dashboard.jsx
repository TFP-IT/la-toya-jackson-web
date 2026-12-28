import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import AnimatedCounter from '@/Components/ui/AnimatedCounter';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import GlassModal from '@/Components/ui/GlassModal';
import MotionReveal from '@/Components/ui/MotionReveal';
import { Award, Coins, HeartHandshake, Repeat, ShoppingBag, Tag } from 'lucide-react';

export default function Dashboard({
    transactions = [],
    humanityImpacts = [],
    designs = [],
    orders = [],
    bargainOffers = [],
    exchangeRequests = [],
    exchangeableProducts = [],
}) {
    const { auth, errors } = usePage().props;
    const user = auth?.user;
    const [reofferPrices, setReofferPrices] = useState({});

    const [exchangeTarget, setExchangeTarget] = useState(null);
    const [exchangeForm, setExchangeForm] = useState({
        target_product_id: '',
        condition_grade: 'mint',
        exchange_reason: 'size_or_fit',
        description: '',
    });

    const submitReoffer = (offer) => {
        const price = Number(reofferPrices[offer.id] ?? offer.floor_price ?? offer.offered_price);
        router.patch(`/bargains/${offer.id}/reoffer`, { offered_price: price }, { preserveScroll: true });
    };

    const openOrderExchange = (order, item) => {
        const defaultTarget =
            exchangeableProducts.find((p) => p.id !== item.product_id)?.id || exchangeableProducts[0]?.id || '';
        setExchangeTarget({ order, item });
        setExchangeForm({
            target_product_id: defaultTarget,
            condition_grade: 'mint',
            exchange_reason: 'size_or_fit',
            description: '',
        });
    };

    const submitOrderExchange = (e) => {
        e.preventDefault();
        if (!exchangeTarget) return;

        router.post(
            `/orders/${exchangeTarget.order.id}/items/${exchangeTarget.item.id}/exchange`,
            exchangeForm,
            {
                preserveScroll: true,
                onSuccess: () => setExchangeTarget(null),
            }
        );
    };

    const selectedReplacement = exchangeableProducts.find(
        (prod) => String(prod.id) === String(exchangeForm.target_product_id)
    );
    const orderExchangeDiff =
        exchangeTarget && selectedReplacement
            ? Number((Number(selectedReplacement.base_price) - Number(exchangeTarget.item.unit_price)).toFixed(2))
            : 0;

    return (
        <AppLayout>
            <Head title="Member Account" />

            <div className="max-w-7xl mx-auto px-6 py-16 space-y-10">
                <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#E7C888]">
                        Member Account
                    </span>
                    <h1 className="mt-2 font-serif text-4xl md:text-5xl text-[#F5EFE6]">
                        Welcome back, {user?.name}
                    </h1>
                    <p className="mt-2 text-sm text-[#B4ADA2]">
                        Review your points balance, store credits, price offers, product exchanges, and verified order contributions.
                    </p>
                </div>

                {/* KPI Summary */}
                <div className="grid md:grid-cols-3 gap-6">
                    <MotionReveal delayMs={0}>
                        <GlassCard variant="prestige" tilt className="p-6 h-full">
                            <div className="flex items-center justify-between text-[#E7C888] font-mono text-[11px] uppercase tracking-[0.16em]">
                                <span>LTJ Points</span>
                                <Coins className="w-4 h-4" />
                            </div>
                            <div className="mt-4 text-4xl font-serif text-[#F5EFE6]">
                                <AnimatedCounter value={Number(user?.points_balance || 0)} />
                            </div>
                            <p className="mt-1 text-xs text-[#B4ADA2]">Available rewards balance</p>
                        </GlassCard>
                    </MotionReveal>

                    <MotionReveal delayMs={80}>
                        <GlassCard variant="elevated" tilt className="p-6 h-full">
                            <div className="flex items-center justify-between text-[#B4ADA2] font-mono text-[11px] uppercase tracking-[0.16em]">
                                <span>Membership & Store Credit</span>
                                <Award className="w-4 h-4 text-[#E7C888]" />
                            </div>
                            <div className="mt-4 flex items-baseline gap-3">
                                <span className="text-3xl font-serif text-[#F5EFE6] capitalize">
                                    {user?.membership_tier}
                                </span>
                                <span className="font-mono text-lg font-medium text-[#E7C888]">
                                    <AnimatedCounter
                                        value={Number(user?.anniversary_credit_balance || 0)}
                                        decimals={2}
                                        prefix="$"
                                    />
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-[#B4ADA2]">Anniversary & trade-in balance</p>
                        </GlassCard>
                    </MotionReveal>

                    <MotionReveal delayMs={160}>
                        <GlassCard variant="emerald" tilt className="p-6 h-full">
                            <div className="flex items-center justify-between text-emerald-300 font-mono text-[11px] uppercase tracking-[0.16em]">
                                <span>Humanity Contributions</span>
                                <HeartHandshake className="w-4 h-4" />
                            </div>
                            <div className="mt-4 text-4xl font-serif text-[#F5EFE6]">
                                <AnimatedCounter value={humanityImpacts.length} />
                            </div>
                            <p className="mt-1 text-xs text-[#B4ADA2]">Order-matched allocations</p>
                        </GlassCard>
                    </MotionReveal>
                </div>

                {/* Price Offers */}
                {bargainOffers.length > 0 && (
                    <MotionReveal>
                        <GlassCard variant="prestige" className="p-6 md:p-7">
                            <h2 className="font-serif text-2xl text-[#F5EFE6] mb-5 flex items-center gap-2">
                                <Tag className="w-5 h-5 text-[#E7C888]" /> Price Offers
                            </h2>
                            {errors?.offered_price && (
                                <div className="mb-4 rounded-xl border border-rose-400/30 bg-rose-950/60 px-4 py-2 text-xs text-rose-200">
                                    {errors.offered_price}
                                </div>
                            )}
                            <div className="space-y-3">
                                {bargainOffers.map((offer) => {
                                    const minAllowed = offer.floor_price ?? 1;
                                    const maxAllowed = offer.product
                                        ? Number((Number(offer.product.base_price) - 0.01).toFixed(2))
                                        : undefined;
                                    const isExpired = Boolean(offer.is_expired && !offer.redeemed_at);
                                    const displayStatus = isExpired ? 'expired' : offer.status;
                                    return (
                                        <div
                                            key={offer.id}
                                            className="rounded-xl ltj-glass-panel p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-transform duration-200 hover:-translate-y-0.5"
                                        >
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono text-xs text-[#E7C888]">
                                                        {offer.product?.sku}
                                                    </span>
                                                    <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full ltj-glass-well text-[#F5EFE6]">
                                                        {displayStatus}
                                                    </span>
                                                    <span className="font-mono text-[10px] text-[#B4ADA2]">
                                                        Attempt #{offer.attempts}
                                                    </span>
                                                </div>
                                                <div className="text-sm font-medium text-[#F5EFE6] mt-1">
                                                    {offer.product?.name}
                                                </div>
                                                <div className="text-xs text-[#B4ADA2] mt-0.5">
                                                    List: ${Number(offer.product?.base_price || 0).toFixed(2)} · Offered: $
                                                    {Number(offer.offered_price).toFixed(2)}
                                                    {offer.counter_price &&
                                                        ` · Counter: $${Number(offer.counter_price).toFixed(2)}`}
                                                </div>
                                                {offer.rejection_reason && (
                                                    <div className="text-xs text-rose-200 mt-1">
                                                        Seller note: {offer.rejection_reason}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex flex-wrap items-center gap-2">
                                                {offer.is_redeemable && (
                                                    <GlassButton
                                                        type="button"
                                                        variant="emerald"
                                                        size="sm"
                                                        onClick={() => router.post(`/bargains/${offer.id}/add-to-cart`)}
                                                    >
                                                        Add to Bag (${Number(offer.effective_price).toFixed(2)})
                                                    </GlassButton>
                                                )}

                                                {offer.redeemed_at && (
                                                    <span className="font-mono text-xs text-emerald-300">Redeemed</span>
                                                )}

                                                {isExpired && (
                                                    <GlassButton href="/shop" variant="glass" size="sm">
                                                        Start Fresh Offer
                                                    </GlassButton>
                                                )}

                                                {offer.status === 'countered' && offer.counter_price && !isExpired && (
                                                    <GlassButton
                                                        type="button"
                                                        variant="emerald"
                                                        size="sm"
                                                        onClick={() =>
                                                            router.post(
                                                                `/bargains/${offer.id}/accept-counter`,
                                                                {},
                                                                { preserveScroll: true }
                                                            )
                                                        }
                                                    >
                                                        Accept ${Number(offer.counter_price).toFixed(2)}
                                                    </GlassButton>
                                                )}

                                                {['rejected', 'countered'].includes(offer.status) &&
                                                    !offer.redeemed_at &&
                                                    !isExpired && (
                                                        <div className="flex items-center gap-2">
                                                            <input
                                                                type="number"
                                                                step="0.01"
                                                                min={minAllowed}
                                                                max={maxAllowed}
                                                                value={reofferPrices[offer.id] ?? minAllowed}
                                                                onChange={(e) =>
                                                                    setReofferPrices((p) => ({
                                                                        ...p,
                                                                        [offer.id]: e.target.value,
                                                                    }))
                                                                }
                                                                className="w-28 rounded-xl ltj-input-glass px-3 py-1.5 text-xs font-mono"
                                                            />
                                                            <GlassButton
                                                                type="button"
                                                                variant="primary"
                                                                size="sm"
                                                                onClick={() => submitReoffer(offer)}
                                                            >
                                                                Set New Price
                                                            </GlassButton>
                                                        </div>
                                                    )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </GlassCard>
                    </MotionReveal>
                )}

                {/* Product Exchanges & Trade-Ins */}
                {exchangeRequests.length > 0 && (
                    <MotionReveal>
                        <GlassCard variant="emerald" className="p-6 md:p-7">
                            <h2 className="font-serif text-2xl text-[#F5EFE6] mb-5 flex items-center gap-2">
                                <Repeat className="w-5 h-5 text-emerald-300" /> Exchanges & Trade-Ins
                            </h2>
                            <div className="space-y-3">
                                {exchangeRequests.map((ex) => (
                                    <div
                                        key={ex.id}
                                        className="rounded-xl ltj-glass-panel p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-transform duration-200 hover:-translate-y-0.5"
                                    >
                                        <div>
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-200">
                                                    {ex.listing_type.replaceAll('_', ' ')}
                                                </span>
                                                <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-full ltj-glass-well text-[#F5EFE6]">
                                                    {ex.status.replaceAll('_', ' ')}
                                                </span>
                                                {ex.order?.order_number && (
                                                    <span className="font-mono text-[11px] text-[#B4ADA2]">
                                                        Orig: {ex.order.order_number}
                                                    </span>
                                                )}
                                                {ex.settlement_order?.order_number && (
                                                    <span className="font-mono text-[11px] text-[#E7C888]">
                                                        Replacement: {ex.settlement_order.order_number} (
                                                        {ex.settlement_order.fulfillment_status})
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-sm font-medium text-[#F5EFE6] mt-1.5">
                                                {ex.product?.name}
                                                {ex.target_product && ` → ${ex.target_product.name}`}
                                            </div>
                                            {ex.admin_notes && (
                                                <div className="text-xs text-[#B4ADA2] mt-1">
                                                    Note: {ex.admin_notes}
                                                </div>
                                            )}
                                        </div>
                                        <div className="font-mono text-xs text-right">
                                            {Number(ex.credit_amount) > 0 && (
                                                <div className="text-emerald-300 font-semibold">
                                                    +${Number(ex.credit_amount).toFixed(2)} Credit
                                                </div>
                                            )}
                                            {Number(ex.price_difference) > 0 && (
                                                <div className="text-[#E7C888] font-semibold">
                                                    Upgrade: +${Number(ex.price_difference).toFixed(2)}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </GlassCard>
                    </MotionReveal>
                )}

                <div className="grid lg:grid-cols-2 gap-8">
                    <MotionReveal>
                        <GlassCard className="p-6 md:p-7 h-full">
                            <h2 className="font-serif text-2xl text-[#F5EFE6] mb-5 flex items-center gap-2">
                                <HeartHandshake className="w-5 h-5 text-emerald-300" /> Humanity Contributions
                            </h2>
                            <div className="space-y-3">
                                {humanityImpacts.map((impact) => (
                                    <div
                                        key={impact.id}
                                        className="rounded-xl ltj-glass-well p-4 flex items-center justify-between gap-4"
                                    >
                                        <div>
                                            <span className="font-mono text-xs text-emerald-300">
                                                {impact.contribution_code}
                                            </span>
                                            <div className="text-sm font-medium text-[#F5EFE6] mt-0.5">
                                                {impact.donated_item_category}
                                            </div>
                                            <div className="text-xs text-[#B4ADA2]">
                                                {impact.partner_name} · {impact.territory}
                                            </div>
                                        </div>
                                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-200">
                                            {impact.status}
                                        </span>
                                    </div>
                                ))}
                                {humanityImpacts.length === 0 && (
                                    <p className="text-sm text-[#B4ADA2]">No contributions recorded yet.</p>
                                )}
                            </div>
                        </GlassCard>
                    </MotionReveal>

                    <MotionReveal delayMs={80}>
                        <GlassCard className="p-6 md:p-7 h-full">
                            <h2 className="font-serif text-2xl text-[#F5EFE6] mb-5 flex items-center gap-2">
                                <Coins className="w-5 h-5 text-[#E7C888]" /> Wallet Activity
                            </h2>
                            <div className="space-y-3">
                                {transactions.map((tx) => (
                                    <div
                                        key={tx.id}
                                        className="rounded-xl ltj-glass-well p-4 flex items-center justify-between gap-4"
                                    >
                                        <div>
                                            <div className="text-sm font-medium text-[#F5EFE6]">{tx.reason}</div>
                                            <div className="font-mono text-[11px] text-[#B4ADA2] uppercase tracking-wider mt-0.5">
                                                {tx.wallet_type.replaceAll('_', ' ')}
                                            </div>
                                        </div>
                                        <span
                                            className={`font-mono font-semibold text-sm ${
                                                tx.type === 'credit' ? 'text-emerald-300' : 'text-rose-300'
                                            }`}
                                        >
                                            {tx.type === 'credit' ? '+' : '-'}
                                            {Number(tx.amount).toLocaleString()}
                                        </span>
                                    </div>
                                ))}
                                {transactions.length === 0 && (
                                    <p className="text-sm text-[#B4ADA2]">No wallet transactions yet.</p>
                                )}
                            </div>
                        </GlassCard>
                    </MotionReveal>
                </div>

                {/* Orders */}
                <MotionReveal>
                    <GlassCard className="p-6 md:p-7">
                        <h2 className="font-serif text-2xl text-[#F5EFE6] mb-5 flex items-center gap-2">
                            <ShoppingBag className="w-5 h-5 text-[#E7C888]" /> Order History
                        </h2>
                        <div className="space-y-4">
                            {orders.map((order) => (
                                <div key={order.id} className="rounded-xl ltj-glass-well p-4 space-y-3">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div className="flex items-center gap-3 flex-wrap">
                                            <span className="font-mono text-xs text-[#E7C888] font-medium">
                                                {order.order_number}
                                            </span>
                                            <span className="uppercase text-[10px] px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[#F5EFE6]">
                                                {order.order_type}
                                            </span>
                                            <span className="font-mono uppercase text-[10px] text-emerald-300">
                                                {order.fulfillment_status}
                                            </span>
                                        </div>
                                        <div className="font-mono text-xs text-[#B4ADA2]">
                                            Total:{' '}
                                            <strong className="text-[#F5EFE6]">
                                                ${Number(order.total_amount).toFixed(2)}
                                            </strong>
                                            {order.humanity_contribution_id &&
                                                ` · Impact: ${order.humanity_contribution_id}`}
                                        </div>
                                    </div>

                                    {order.items?.length > 0 && (
                                        <div className="pt-3 border-t border-white/10 space-y-2">
                                            {order.items.map((item) => (
                                                <div
                                                    key={item.id}
                                                    className="flex flex-wrap items-center justify-between gap-3 text-xs"
                                                >
                                                    <div>
                                                        <span className="text-[#F5EFE6] font-medium">
                                                            {item.product_name}
                                                        </span>
                                                        <span className="font-mono text-[#B4ADA2] ml-2">
                                                            ({item.sku}) · Qty {item.quantity} · $
                                                            {Number(item.unit_price).toFixed(2)}
                                                        </span>
                                                    </div>
                                                    {item.can_exchange ? (
                                                        <GlassButton
                                                            type="button"
                                                            variant="glass"
                                                            size="sm"
                                                            onClick={() => openOrderExchange(order, item)}
                                                        >
                                                            <Repeat className="w-3 h-3 text-[#E7C888]" /> Exchange Product
                                                        </GlassButton>
                                                    ) : item.has_exchange_request ? (
                                                        <span className="font-mono text-emerald-300 text-[11px]">
                                                            Exchange Requested
                                                        </span>
                                                    ) : null}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                            {orders.length === 0 && (
                                <p className="py-4 text-[#B4ADA2] text-center text-sm">No orders yet.</p>
                            )}
                        </div>
                    </GlassCard>
                </MotionReveal>
            </div>

            <GlassModal
                open={Boolean(exchangeTarget)}
                onClose={() => setExchangeTarget(null)}
                badge="Order Item Exchange"
                badgeIcon={Repeat}
                badgeTone="emerald"
                title={exchangeTarget?.item?.product_name}
                subtitle={
                    exchangeTarget
                        ? `Order ${exchangeTarget.order.order_number} · Paid $${Number(
                              exchangeTarget.item.unit_price
                          ).toFixed(2)} USD`
                        : ''
                }
            >
                {exchangeTarget && (
                    <>
                        {(errors?.target_product_id || errors?.exchange_reason || errors?.condition_grade) && (
                            <div className="mt-4 rounded-xl border border-rose-400/30 bg-rose-950/60 px-4 py-2.5 text-xs text-rose-200">
                                {errors.target_product_id || errors.exchange_reason || errors.condition_grade}
                            </div>
                        )}

                        <form onSubmit={submitOrderExchange} className="mt-5 space-y-4">
                            <div>
                                <label className="block text-xs text-[#B4ADA2] mb-1.5">Exchange For Product</label>
                                <select
                                    value={exchangeForm.target_product_id}
                                    onChange={(e) =>
                                        setExchangeForm((p) => ({ ...p, target_product_id: e.target.value }))
                                    }
                                    className="w-full rounded-xl ltj-input-glass px-3.5 py-2.5 text-sm"
                                    required
                                >
                                    {exchangeableProducts.map((prod) => (
                                        <option key={prod.id} value={prod.id}>
                                            {prod.sku} — {prod.name} (${Number(prod.base_price).toFixed(2)})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs text-[#B4ADA2] mb-1.5">Exchange Reason</label>
                                    <select
                                        value={exchangeForm.exchange_reason}
                                        onChange={(e) =>
                                            setExchangeForm((p) => ({ ...p, exchange_reason: e.target.value }))
                                        }
                                        className="w-full rounded-xl ltj-input-glass px-3.5 py-2.5 text-sm"
                                    >
                                        <option value="size_or_fit">Size or Fit</option>
                                        <option value="style_upgrade">Style Change / Upgrade</option>
                                        <option value="color_preference">Color Preference</option>
                                        <option value="damaged_item">Damaged / Defect</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs text-[#B4ADA2] mb-1.5">Item Condition</label>
                                    <select
                                        value={exchangeForm.condition_grade}
                                        onChange={(e) =>
                                            setExchangeForm((p) => ({ ...p, condition_grade: e.target.value }))
                                        }
                                        className="w-full rounded-xl ltj-input-glass px-3.5 py-2.5 text-sm"
                                    >
                                        <option value="mint">Mint / Unworn</option>
                                        <option value="excellent">Excellent</option>
                                        <option value="good">Good</option>
                                        <option value="needs_repair">Needs Repair</option>
                                    </select>
                                </div>
                            </div>

                            <div className="ltj-glass-well rounded-xl p-3.5 text-xs text-[#B4ADA2] flex justify-between">
                                <span>Settlement Adjustment</span>
                                <span
                                    className={`font-mono font-semibold ${
                                        orderExchangeDiff < 0 ? 'text-emerald-300' : 'text-[#F5EFE6]'
                                    }`}
                                >
                                    {orderExchangeDiff > 0
                                        ? `+$${orderExchangeDiff.toFixed(2)} upgrade difference`
                                        : orderExchangeDiff < 0
                                          ? `+$${Math.abs(orderExchangeDiff).toFixed(2)} LTJ 365 Credit refund`
                                          : 'Even exchange ($0.00 difference)'}
                                </span>
                            </div>

                            <textarea
                                rows={2}
                                value={exchangeForm.description}
                                onChange={(e) =>
                                    setExchangeForm((p) => ({ ...p, description: e.target.value }))
                                }
                                placeholder="Size note, replacement instructions, or issue details..."
                                className="w-full rounded-xl ltj-input-glass px-3.5 py-2.5 text-sm"
                            />

                            <GlassButton type="submit" variant="primary" size="lg" className="w-full">
                                Submit Exchange Request
                            </GlassButton>
                        </form>
                    </>
                )}
            </GlassModal>
        </AppLayout>
    );
}
