import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, ShoppingBag, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import CouponTicket from '@/Components/shop/CouponTicket';
import { EditorialPageHeader, EditorialSectionHeader } from '@/Components/ui';
import { formatCurrency } from '@/lib/formatCurrency';
import { variantSummary } from '@/lib/variantSummary';

export default function Cart({ items = [], subtotal = 0, pricing = {}, availableCoupons = [] }) {
    const { auth, currency } = usePage().props;
    const [manualCode, setManualCode] = useState('');

    const fmt = (val) => formatCurrency(val, currency);

    const displaySubtotal = Number(pricing?.subtotal ?? subtotal ?? 0);
    const discountAmount = Number(pricing?.discount_amount ?? 0);
    const deliveryFee = Number(pricing?.delivery_fee ?? 0);
    const estimatedTotal = Number(pricing?.estimated_total ?? displaySubtotal + deliveryFee);
    const appliedCoupon = pricing?.applied_coupon || null;
    const couponError = pricing?.coupon_error || null;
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

            <div className="ltj-page py-4">
                <EditorialPageHeader
                    eyebrow={`${items.length} ${items.length === 1 ? 'piece' : 'pieces'}`}
                    title="Your bag"
                    className="!mb-6"
                />

                {items.length > 0 && (
                    <div className="mb-8 rounded-2xl bg-sky px-5 py-4">
                        <p className="text-base font-medium">
                            {freeDeliveryReason
                                ? `Free delivery is on: ${freeDeliveryReason}`
                                : remainingForFreeShipping > 0
                                  ? `Add ${fmt(remainingForFreeShipping)} more for free delivery`
                                  : 'You have free delivery'}
                        </p>
                        <div className="mt-3 h-2 rounded-full bg-white overflow-hidden" aria-hidden="true">
                            <div
                                className="h-full rounded-full bg-cobalt transition-[width] duration-500"
                                style={{ width: `${freeDeliveryReason ? 100 : Math.min(100, 100 - (remainingForFreeShipping / 60) * 100)}%` }}
                            />
                        </div>
                    </div>
                )}

                {items.length === 0 ? (
                    <div className="py-20 text-center border-b border-ink/15">
                        <ShoppingBag className="w-8 h-8 ltj-muted mx-auto mb-4 opacity-60" />
                        <p className="font-serif text-2xl ltj-ink mb-2">Your bag is empty</p>
                        <p className="text-sm ltj-muted mb-7">Explore seasonal silhouettes and numbered atelier editions.</p>
                        <Link
                            href="/shop"
                            className="inline-flex items-center gap-2 px-7 py-3.5  rounded-full bg-cobalt text-white text-xs font-medium hover:bg-cobalt-deep transition"
                        >
                            Explore Catalog <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>
                ) : (
                    <div className="grid lg:grid-cols-12 gap-12 items-start">
                        {/* Left Unboxed Boutique Ledger */}
                        <div className="lg:col-span-8 space-y-12">
                            <div className="divide-y divide-ink/15 border-b border-ink/15">
                                {items.map((item) => {
                                    const thumb = item.product?.thumbnail_url || item.product?.image_url || null;
                                    return (
                                        <div
                                            key={item.id}
                                            className="py-6 first:pt-0 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
                                        >
                                            <div className="flex items-start gap-5 min-w-0">
                                                <Link
                                                    href={`/products/${item.product?.slug}`}
                                                    className="w-20 sm:w-24 aspect-[4/5] shrink-0 overflow-hidden rounded-sm bg-fog"
                                                >
                                                    {thumb && (
                                                        <img
                                                            src={thumb}
                                                            alt={item.product?.name || 'Cart item'}
                                                            className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-500"
                                                        />
                                                    )}
                                                </Link>

                                                <div className="min-w-0 pt-0.5">
                                                    <div className="flex flex-wrap items-center gap-2 text-xs ltj-muted">
                                                        <span className="ltj-gold-ink font-medium">
                                                            {item.product?.sku}
                                                        </span>
                                                        {variantSummary(item.customization_snapshot) && (
                                                            <>
                                                                <span aria-hidden="true">·</span>
                                                                <span className="ltj-ink">
                                                                    {variantSummary(item.customization_snapshot)}
                                                                </span>
                                                            </>
                                                        )}
                                                        {item.bargain_offer_id && (
                                                            <>
                                                                <span aria-hidden="true">·</span>
                                                                <span className="text-ink font-semibold">
                                                                    Accepted Offer
                                                                </span>
                                                            </>
                                                        )}
                                                    </div>

                                                    <Link
                                                        href={`/products/${item.product?.slug}`}
                                                        className="block font-serif text-xl ltj-ink hover:underline underline-offset-4 mt-1 truncate"
                                                    >
                                                        {item.product?.name}
                                                    </Link>

                                                    <div className="text-xs ltj-muted mt-1 tabular-nums">
                                                        {fmt(item.unit_price)} each
                                                    </div>

                                                    {item.customization_snapshot?.monogram && (
                                                        <div className="text-xs font-serif italic ltj-gold-ink mt-1.5">
                                                            Monogram: {item.customization_snapshot.monogram}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-4 self-end sm:self-center shrink-0">
                                                {item.bargain_offer_id ? (
                                                    <span className="px-3 py-1.5 rounded-sm border border-ink/15 text-xs ltj-ink">
                                                        Qty 1
                                                    </span>
                                                ) : (
                                                    <select
                                                        value={item.quantity}
                                                        onChange={(e) => updateQty(item.id, Number(e.target.value))}
                                                        aria-label={`Quantity for ${item.product?.name}`}
                                                        className="rounded-sm ltj-input-glass px-3 h-11 text-base"
                                                    >
                                                        {[...new Set([1, 2, 3, 4, 5, 10, item.quantity])].sort((a, b) => a - b).map((n) => (
                                                            <option key={n} value={n}>
                                                                {n}
                                                            </option>
                                                        ))}
                                                    </select>
                                                )}

                                                <span className="w-24 text-right text-sm font-medium ltj-ink tabular-nums">
                                                    {fmt(Number(item.unit_price) * item.quantity)}
                                                </span>

                                                <button
                                                    type="button"
                                                    onClick={() => removeItem(item.id)}
                                                    className="p-1.5 ltj-muted hover:text-danger transition cursor-pointer"
                                                    aria-label="Remove item"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Editorial Promo Codes Section */}
                            {availableCoupons.length > 0 && (
                                <div className="space-y-5">
                                    <EditorialSectionHeader
                                        title="Available Codes"
                                        action={
                                            appliedCoupon && (
                                                <button
                                                    type="button"
                                                    onClick={removeCoupon}
                                                    className="inline-flex items-center gap-1 text-xs text-danger hover:underline cursor-pointer"
                                                >
                                                    <X className="w-3.5 h-3.5" /> Remove {appliedCoupon.code}
                                                </button>
                                            )
                                        }
                                    />

                                    <div className="grid sm:grid-cols-2 gap-3.5">
                                        {availableCoupons.map((coupon) => {
                                            const isApplied = appliedCoupon?.id === coupon.id;
                                            return (
                                                <CouponTicket
                                                    key={coupon.id}
                                                    coupon={coupon}
                                                    isApplied={isApplied}
                                                    onClick={() =>
                                                        isApplied ? removeCoupon() : applyCouponById(coupon.id)
                                                    }
                                                />
                                            );
                                        })}
                                    </div>

                                    {couponError && (
                                        <div className="rounded-sm ltj-badge-rose px-3.5 py-2.5 text-xs">
                                            {couponError}
                                        </div>
                                    )}

                                    <form onSubmit={applyManualCoupon} className="flex gap-2.5 max-w-md pt-1">
                                        <input
                                            type="text"
                                            value={manualCode}
                                            onChange={(e) => setManualCode(e.target.value)}
                                            autoComplete="off"
                                            placeholder="Enter promo code (e.g. BAG20)"
                                            className="flex-1 rounded-sm ltj-input-glass px-3.5 py-2.5 text-xs font-mono"
                                        />
                                        <button
                                            type="submit"
                                            className="px-5 py-2.5 rounded-sm border border-ink/25 bg-white/85 text-xs font-medium ltj-ink hover:border-ink transition cursor-pointer whitespace-nowrap"
                                        >
                                            Apply Code
                                        </button>
                                    </form>
                                </div>
                            )}
                        </div>

                        {/* Right Architectural Order Summary Rail */}
                        <aside className="lg:col-span-4 rounded-sm border border-ink/16 bg-white/88 p-7 space-y-5 lg:sticky lg:top-24">
                            <h2 className="font-serif text-2xl ltj-ink border-b border-ink/12 pb-3">
                                Order Summary
                            </h2>

                            <div className="space-y-3 text-sm border-b border-ink/12 pb-5">
                                <div className="flex justify-between ltj-muted">
                                    <span>Subtotal</span>
                                    <span className="font-medium ltj-ink tabular-nums">{fmt(displaySubtotal)}</span>
                                </div>
                                {discountAmount > 0 && (
                                    <div className="flex justify-between text-ink font-medium">
                                        <span>Code ({appliedCoupon?.code})</span>
                                        <span className="tabular-nums">-{fmt(discountAmount)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between ltj-muted">
                                    <span>Delivery</span>
                                    <span className={`font-medium tabular-nums ${deliveryFee === 0 ? 'text-ink' : 'ltj-ink'}`}>
                                        {deliveryFee === 0 ? 'Complimentary' : fmt(deliveryFee)}
                                    </span>
                                </div>
                                {freeDeliveryReason && (
                                    <div className="text-xs text-ink">
                                        ✓ {freeDeliveryReason}
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-between items-baseline">
                                <span className="text-xs ltj-muted">Total</span>
                                <span className="font-serif text-3xl ltj-ink tabular-nums">{fmt(estimatedTotal)}</span>
                            </div>

                            <p className="text-xs ltj-muted leading-relaxed">
                                Includes 1 verified Buy One, Give One essential garment allocation at checkout.
                            </p>

                            <Link
                                href={auth?.user ? '/checkout' : '/login'}
                                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5  rounded-full bg-cobalt text-white text-base font-medium hover:bg-cobalt-deep transition whitespace-nowrap"
                            >
                                {auth?.user ? `Checkout · ${fmt(estimatedTotal)}` : 'Sign in to Checkout'}{' '}
                                <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                        </aside>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
