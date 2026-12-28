import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, CheckCircle2, ShoppingBag, Tag, Trash2, Truck, X } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import MotionReveal from '@/Components/ui/MotionReveal';

export default function Cart({ items = [], subtotal = 0, pricing = {}, availableCoupons = [] }) {
    const { auth } = usePage().props;
    const [manualCode, setManualCode] = useState('');

    const displaySubtotal = Number(pricing?.subtotal ?? subtotal ?? 0);
    const discountAmount = Number(pricing?.discount_amount ?? 0);
    const deliveryFee = Number(pricing?.delivery_fee ?? 0);
    const estimatedTotal = Number(pricing?.estimated_total ?? displaySubtotal + deliveryFee);
    const appliedCoupon = pricing?.applied_coupon || null;
    const freeDeliveryReason = pricing?.free_delivery_reason || null;
    const remainingForFreeShipping = Math.max(0, 60 - Math.max(0, displaySubtotal - discountAmount));

    const updateQty = (id, quantity) => {
        router.patch(`/cart/${id}`, { quantity }, { preserveScroll: true });
    };

    const removeItem = (id) => {
        router.delete(`/cart/${id}`, { preserveScroll: true });
    };

    const applyCouponById = (couponId) => {
        router.post('/cart/coupon', { coupon_id: couponId }, { preserveScroll: true });
    };

    const applyManualCoupon = (e) => {
        e.preventDefault();
        if (!manualCode.trim()) {
            return;
        }
        router.post('/cart/coupon', { code: manualCode.trim() }, { preserveScroll: true });
    };

    const removeCoupon = () => {
        router.delete('/cart/coupon', { preserveScroll: true });
    };

    const couponTicketCls = (coupon, isApplied) => {
        if (isApplied) {
            return 'ring-2 ring-[#C99838] bg-[#FAF3E0] border-[#C99838] text-[#121214]';
        }
        if (coupon.discount_type === 'free_delivery') {
            return 'bg-[#F5F964] border-[#C9C92E] text-[#121214]';
        }
        if (coupon.category_slug === 'accessories') {
            return 'bg-[#FDE2E7] border-[#E89CAE] text-[#9F1239]';
        }
        return 'bg-[#F7CCD5] border-[#DF98A8] text-[#121214]';
    };

    return (
        <AppLayout>
            <Head title="Shopping Bag" />

            <div className="max-w-5xl mx-auto px-6 py-16 space-y-10">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.24em] ltj-gold-ink font-semibold">
                            Order Preparation · {items.length} {items.length === 1 ? 'Piece' : 'Pieces'}
                        </span>
                        <h1 className="mt-2 font-serif text-4xl ltj-ink">My bag</h1>
                    </div>

                    {/* Signature Espresso Leather + Gold Arched Handles Tote Graphic */}
                    {items.length > 0 && (
                        <div className="flex items-center gap-3.5 px-4 py-3 rounded-2xl bg-[#383115] text-[#F6E3A6] border border-[#E7C888]/50 shadow-[0_12px_28px_rgba(42,36,14,0.28),0_0_20px_rgba(213,170,82,0.18)]">
                            <svg viewBox="0 0 40 40" className="w-9 h-9 shrink-0" fill="none" aria-hidden="true">
                                <path d="M13 15 C13 7, 27 7, 27 15" stroke="#D5AA52" strokeWidth="2.4" strokeLinecap="round" />
                                <rect x="6" y="15" width="28" height="20" rx="4" fill="#1F1E22" stroke="#E7C888" strokeWidth="1.4" />
                                <text x="20" y="28" textAnchor="middle" fill="#F4DCA7" fontSize="6" fontWeight="700" fontFamily="serif">
                                    LTJ
                                </text>
                            </svg>
                            <div>
                                <div className="font-serif text-xs uppercase tracking-[0.2em] text-[#F4DCA7]">
                                    La Toya Jackson
                                </div>
                                <div className="font-mono text-[10px] text-[#CFC7BC]">
                                    {freeDeliveryReason || `$${remainingForFreeShipping.toFixed(2)} away from Free Delivery`}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {items.length === 0 ? (
                    <MotionReveal>
                        <GlassCard className="p-12 text-center bg-white">
                            <ShoppingBag className="w-10 h-10 ltj-muted mx-auto mb-4" />
                            <p className="ltj-muted mb-6">Your bag is currently empty.</p>
                            <GlassButton href="/shop" variant="primary" size="lg">
                                Explore Catalog <ArrowRight className="w-4 h-4" />
                            </GlassButton>
                        </GlassCard>
                    </MotionReveal>
                ) : (
                    <div className="grid lg:grid-cols-3 gap-8 items-start">
                        <div className="lg:col-span-2 space-y-5">
                            <div className="space-y-4">
                                {items.map((item, idx) => (
                                    <MotionReveal key={item.id} delayMs={Math.min(idx * 55, 275)}>
                                        <GlassCard interactive className="p-5 bg-white">
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="text-[10px] font-mono uppercase ltj-gold-ink font-semibold">
                                                            {item.product?.sku}
                                                        </span>
                                                        {item.bargain_offer_id && (
                                                            <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full ltj-badge-emerald">
                                                                Accepted Offer
                                                            </span>
                                                        )}
                                                        {item.customization_snapshot?.size && (
                                                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full ltj-glass-well ltj-ink">
                                                                Size {item.customization_snapshot.size}
                                                            </span>
                                                        )}
                                                        {item.customization_snapshot?.monogram && (
                                                            <span className="text-[10px] font-serif italic px-2.5 py-0.5 rounded-full bg-[#FBF0D6] border border-[#C99838]/40 text-[#8E641D]">
                                                                Engraved: {item.customization_snapshot.monogram}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <Link
                                                        href={`/products/${item.product?.slug}`}
                                                        className="block font-serif text-lg ltj-ink hover:text-[#C40A20] transition mt-0.5"
                                                    >
                                                        {item.product?.name}
                                                    </Link>
                                                    <div className="font-mono text-xs ltj-muted mt-0.5">
                                                        ${Number(item.unit_price).toFixed(2)} each
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3 self-end sm:self-center">
                                                    {item.bargain_offer_id ? (
                                                        <span className="rounded-xl ltj-glass-well px-3 py-1.5 font-mono text-xs ltj-ink">
                                                            Qty: 1
                                                        </span>
                                                    ) : (
                                                        <select
                                                            value={item.quantity}
                                                            onChange={(e) => updateQty(item.id, Number(e.target.value))}
                                                            className="rounded-xl ltj-input-glass px-3 py-1.5 text-sm font-mono"
                                                        >
                                                            {[1, 2, 3, 4, 5, 10].map((n) => (
                                                                <option key={n} value={n}>
                                                                    {n}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    )}
                                                    <span className="w-20 text-right font-mono font-semibold ltj-ink">
                                                        ${(Number(item.unit_price) * item.quantity).toFixed(2)}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeItem(item.id)}
                                                        className="p-2 rounded-lg ltj-muted hover:text-[#C40A20] hover:bg-black/5 transition cursor-pointer"
                                                        aria-label="Remove item"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        </GlassCard>
                                    </MotionReveal>
                                ))}
                            </div>

                            {/* Interactive Pastel Coupon Ticket Tray */}
                            {availableCoupons.length > 0 && (
                                <GlassCard variant="elevated" className="p-5 space-y-4 bg-white">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] ltj-muted font-semibold flex items-center gap-1.5">
                                            <Tag className="w-3.5 h-3.5 ltj-gold-ink" /> Tap a coupon to use it
                                        </span>
                                        {appliedCoupon && (
                                            <button
                                                type="button"
                                                onClick={removeCoupon}
                                                className="inline-flex items-center gap-1 font-mono text-[10px] text-[#C40A20] hover:underline cursor-pointer"
                                            >
                                                <X className="w-3 h-3" /> Clear ({appliedCoupon.code})
                                            </button>
                                        )}
                                    </div>

                                    <div className="grid sm:grid-cols-2 gap-2.5">
                                        {availableCoupons.map((coupon) => {
                                            const isApplied = appliedCoupon?.id === coupon.id;
                                            return (
                                                <button
                                                    key={coupon.id}
                                                    type="button"
                                                    onClick={() =>
                                                        isApplied ? removeCoupon() : applyCouponById(coupon.id)
                                                    }
                                                    className={`rounded-xl border-2 border-dashed p-3 text-left transition cursor-pointer flex items-center justify-between gap-2 ${couponTicketCls(coupon, isApplied)}`}
                                                >
                                                    <div>
                                                        <div className="font-mono text-xs font-bold">
                                                            {coupon.badge_text || coupon.code}
                                                        </div>
                                                        <div className="text-[11px] opacity-80 mt-0.5">
                                                            {coupon.subtitle || coupon.title}
                                                        </div>
                                                    </div>
                                                    {isApplied ? (
                                                        <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                                                    ) : (
                                                        <span className="font-mono text-[10px] uppercase font-bold shrink-0">
                                                            Apply
                                                        </span>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    <form onSubmit={applyManualCoupon} className="flex gap-2 pt-1">
                                        <input
                                            type="text"
                                            value={manualCode}
                                            onChange={(e) => setManualCode(e.target.value)}
                                            placeholder="Have a promo code? (e.g., BAG20)"
                                            className="flex-1 rounded-xl ltj-input-glass px-3.5 py-2 text-xs font-mono uppercase"
                                        />
                                        <GlassButton type="submit" variant="ivory" size="sm">
                                            Apply Code
                                        </GlassButton>
                                    </form>
                                </GlassCard>
                            )}
                        </div>

                        {/* Clean White Bag Receipt Card */}
                        <MotionReveal delayMs={100}>
                            <GlassCard variant="elevated" className="p-6 h-fit space-y-4 bg-white border-t-4 border-t-[#D5AA52]">
                                <h2 className="font-serif text-xl ltj-ink">Order Summary</h2>
                                <div className="space-y-2.5 text-sm border-b ltj-divider pb-4">
                                    <div className="flex justify-between ltj-muted">
                                        <span>Subtotal</span>
                                        <span className="font-mono font-semibold ltj-ink">
                                            ${displaySubtotal.toFixed(2)}
                                        </span>
                                    </div>
                                    {discountAmount > 0 && (
                                        <div className="flex justify-between text-emerald-700 font-medium">
                                            <span>Coupon ({appliedCoupon?.code})</span>
                                            <span className="font-mono">-${discountAmount.toFixed(2)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between ltj-muted">
                                        <span className="inline-flex items-center gap-1.5">
                                            <Truck className="w-3.5 h-3.5 ltj-gold-ink" /> Delivery
                                        </span>
                                        <span className={`font-mono font-semibold ${deliveryFee === 0 ? 'text-emerald-700' : 'ltj-ink'}`}>
                                            {deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}
                                        </span>
                                    </div>
                                    {freeDeliveryReason && (
                                        <div className="text-[11px] font-mono text-emerald-700 font-medium">
                                            ✓ {freeDeliveryReason}
                                        </div>
                                    )}
                                </div>

                                <div className="flex justify-between items-baseline">
                                    <span className="font-mono text-xs uppercase tracking-wider ltj-muted">
                                        TOTAL
                                    </span>
                                    <span className="font-serif text-2xl font-bold ltj-ink">
                                        ${estimatedTotal.toFixed(2)}
                                    </span>
                                </div>

                                <div className="ltj-badge-emerald rounded-xl p-3 text-xs">
                                    Includes 1 verified Buy One, Give One garment allocation at checkout.
                                </div>

                                <GlassButton
                                    href={auth?.user ? '/checkout' : '/login'}
                                    variant="primary"
                                    size="lg"
                                    className="w-full"
                                >
                                    {auth?.user ? `Check out · $${estimatedTotal.toFixed(2)}` : 'Log in to check out'}{' '}
                                    <ArrowRight className="w-4 h-4" />
                                </GlassButton>
                            </GlassCard>
                        </MotionReveal>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
