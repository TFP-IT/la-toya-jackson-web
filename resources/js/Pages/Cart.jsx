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

    return (
        <AppLayout>
            <Head title="Shopping Bag" />

            <div className="max-w-5xl mx-auto px-6 py-16 space-y-10">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#E7C888]">
                            Order Preparation · {items.length} {items.length === 1 ? 'Piece' : 'Pieces'}
                        </span>
                        <h1 className="mt-2 font-serif text-4xl text-[#F5EFE6]">My Bag</h1>
                    </div>

                    {/* Signature La Toya Jackson Tote Header Stage */}
                    {items.length > 0 && (
                        <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl ltj-glass-prestige border border-[#E7C888]/35">
                            <div className="w-10 h-10 rounded-xl bg-[#070709] border border-[#E7C888]/60 flex items-center justify-center shadow-inner">
                                <ShoppingBag className="w-4 h-4 text-[#E7C888]" />
                            </div>
                            <div>
                                <div className="font-serif text-xs uppercase tracking-[0.2em] text-[#F4DCA7]">
                                    La Toya Jackson
                                </div>
                                <div className="font-mono text-[10px] text-[#B4ADA2]">
                                    {freeDeliveryReason || `$${remainingForFreeShipping.toFixed(2)} away from Free Delivery`}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {items.length === 0 ? (
                    <MotionReveal>
                        <GlassCard className="p-12 text-center">
                            <ShoppingBag className="w-10 h-10 text-[#B4ADA2]/60 mx-auto mb-4" />
                            <p className="text-[#B4ADA2] mb-6">Your bag is currently empty.</p>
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
                                        <GlassCard interactive className="p-5">
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="text-[10px] font-mono uppercase text-[#E7C888]">
                                                            {item.product?.sku}
                                                        </span>
                                                        {item.bargain_offer_id && (
                                                            <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-200">
                                                                Accepted Offer
                                                            </span>
                                                        )}
                                                        {item.customization_snapshot?.size && (
                                                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full ltj-glass-well text-[#F5EFE6]">
                                                                Size {item.customization_snapshot.size}
                                                            </span>
                                                        )}
                                                        {item.customization_snapshot?.monogram && (
                                                            <span className="text-[10px] font-serif italic px-2.5 py-0.5 rounded-full bg-[#E7C888]/15 border border-[#E7C888]/35 text-[#F4DCA7]">
                                                                Engraved: {item.customization_snapshot.monogram}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <Link
                                                        href={`/products/${item.product?.slug}`}
                                                        className="block font-serif text-lg text-[#F5EFE6] hover:text-[#E7C888] transition mt-0.5"
                                                    >
                                                        {item.product?.name}
                                                    </Link>
                                                    <div className="font-mono text-xs text-[#B4ADA2] mt-0.5">
                                                        ${Number(item.unit_price).toFixed(2)} each
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3 self-end sm:self-center">
                                                    {item.bargain_offer_id ? (
                                                        <span className="rounded-xl ltj-glass-well px-3 py-1.5 font-mono text-xs text-[#F5EFE6]">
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
                                                    <span className="w-20 text-right font-mono font-semibold text-[#E7C888]">
                                                        ${(Number(item.unit_price) * item.quantity).toFixed(2)}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeItem(item.id)}
                                                        className="p-2 rounded-lg text-[#B4ADA2] hover:text-rose-300 hover:bg-white/10 transition cursor-pointer"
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

                            {/* Interactive Coupon Ticket Tray */}
                            {availableCoupons.length > 0 && (
                                <GlassCard variant="well" className="p-5 space-y-4">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#E7C888] flex items-center gap-1.5">
                                            <Tag className="w-3.5 h-3.5" /> Tap a Coupon to Use It
                                        </span>
                                        {appliedCoupon && (
                                            <button
                                                type="button"
                                                onClick={removeCoupon}
                                                className="inline-flex items-center gap-1 font-mono text-[10px] text-rose-300 hover:text-rose-200 cursor-pointer"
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
                                                    className={`rounded-xl border border-dashed p-3 text-left transition cursor-pointer flex items-center justify-between gap-2 ${
                                                        isApplied
                                                            ? 'ltj-glass-prestige border-[#E7C888] shadow-[0_0_20px_rgba(231,200,136,0.16)]'
                                                            : 'ltj-glass-panel border-white/15 hover:border-[#E7C888]/50'
                                                    }`}
                                                >
                                                    <div>
                                                        <div className="font-mono text-xs font-bold text-[#F4DCA7]">
                                                            {coupon.badge_text || coupon.code}
                                                        </div>
                                                        <div className="text-[11px] text-[#B4ADA2] mt-0.5">
                                                            {coupon.subtitle || coupon.title}
                                                        </div>
                                                    </div>
                                                    {isApplied ? (
                                                        <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                                                    ) : (
                                                        <span className="font-mono text-[10px] uppercase text-[#E7C888] shrink-0">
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
                                        <GlassButton type="submit" variant="glass" size="sm">
                                            Apply Code
                                        </GlassButton>
                                    </form>
                                </GlassCard>
                            )}
                        </div>

                        {/* Bag Receipt Summary */}
                        <MotionReveal delayMs={100}>
                            <GlassCard variant="prestige" className="p-6 h-fit space-y-4">
                                <h2 className="font-serif text-xl text-[#F5EFE6]">Order Summary</h2>
                                <div className="space-y-2.5 text-sm border-b border-white/10 pb-4">
                                    <div className="flex justify-between text-[#B4ADA2]">
                                        <span>Subtotal</span>
                                        <span className="font-mono font-semibold text-[#F5EFE6]">
                                            ${displaySubtotal.toFixed(2)}
                                        </span>
                                    </div>
                                    {discountAmount > 0 && (
                                        <div className="flex justify-between text-emerald-300">
                                            <span>Coupon ({appliedCoupon?.code})</span>
                                            <span className="font-mono">-${discountAmount.toFixed(2)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-[#B4ADA2]">
                                        <span className="inline-flex items-center gap-1.5">
                                            <Truck className="w-3.5 h-3.5 text-[#E7C888]" /> Delivery
                                        </span>
                                        <span className={`font-mono ${deliveryFee === 0 ? 'text-emerald-300' : 'text-[#F5EFE6]'}`}>
                                            {deliveryFee === 0 ? 'FREE' : `$${deliveryFee.toFixed(2)}`}
                                        </span>
                                    </div>
                                    {freeDeliveryReason && (
                                        <div className="text-[11px] font-mono text-emerald-300">
                                            ✓ {freeDeliveryReason}
                                        </div>
                                    )}
                                </div>

                                <div className="flex justify-between items-baseline">
                                    <span className="font-mono text-xs uppercase tracking-wider text-[#B4ADA2]">
                                        Total
                                    </span>
                                    <span className="font-serif text-2xl text-[#E7C888]">
                                        ${estimatedTotal.toFixed(2)}
                                    </span>
                                </div>

                                <div className="ltj-glass-emerald rounded-xl p-3 text-xs text-emerald-200">
                                    Includes 1 verified Buy One, Give One garment allocation at checkout.
                                </div>

                                <GlassButton
                                    href={auth?.user ? '/checkout' : '/login'}
                                    variant="primary"
                                    size="lg"
                                    className="w-full"
                                >
                                    {auth?.user ? 'Proceed to Checkout' : 'Log in to check out'}{' '}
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
