import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, HeartHandshake, Plus } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import { formatCurrency } from '@/lib/formatCurrency';
import { variantSummary } from '@/lib/variantSummary';

export default function Checkout({
    items = [],
    subtotal = 0,
    pricing = {},
    addresses = [],
    maxPointsRedeemable = 0,
    availableCredit = 0,
}) {
    const { currency } = usePage().props;
    const fmt = (val) => formatCurrency(val, currency);

    const defaultAddress = addresses.find((a) => a.is_default) || addresses[0] || null;
    const [showNewAddress, setShowNewAddress] = useState(false);

    const { data, setData, post, processing } = useForm({
        points_to_redeem: 0,
        use_anniversary_credit: false,
        delivery_mode: 'standard',
        preferred_delivery_date: '',
        address_id: defaultAddress?.id || '',
    });

    const addressForm = useForm({
        label: 'HOME',
        recipient_name: '',
        phone: '',
        address_line_1: '',
        city: '',
        postal_code: '',
        country: 'United States',
        is_default: true,
    });

    const baseSubtotal = Number(pricing?.subtotal ?? subtotal ?? 0);
    const couponDiscount = Number(pricing?.discount_amount ?? 0);
    const baseDelivery = data.delivery_mode === 'outlet_collection' ? 0 : Number(pricing?.delivery_fee ?? 0);
    const netBeforeWallet = Math.max(0, baseSubtotal - couponDiscount + baseDelivery);

    const pointsDiscount = Math.min(netBeforeWallet, Number(data.points_to_redeem || 0) / 100);
    const afterPoints = Math.max(0, netBeforeWallet - pointsDiscount);
    const creditUsed = data.use_anniversary_credit ? Math.min(availableCredit, afterPoints) : 0;
    const total = Math.max(0, afterPoints - creditUsed);

    const submit = (e) => {
        e.preventDefault();
        post('/checkout');
    };

    const saveInlineAddress = (e) => {
        e.preventDefault();
        addressForm.post('/addresses', {
            preserveScroll: true,
            onSuccess: () => {
                setShowNewAddress(false);
                addressForm.reset('recipient_name', 'phone', 'address_line_1', 'city', 'postal_code');
                router.reload({ only: ['addresses'] });
            },
        });
    };

    return (
        <AppLayout>
            <Head title="Checkout" />

            <div className="ltj-page py-4">
                {/* Editorial Header */}
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/15 pb-6 mb-10">
                    <div>
                        <Link
                            href="/cart"
                            className="inline-flex items-center gap-1.5 text-base mb-4 hover:underline"
                        >
                            <ArrowLeft className="w-3 h-3" /> Back to bag
                        </Link>
                        <h1 className="font-serif text-4xl sm:text-5xl">Checkout</h1>
                    </div>
                    <span className="text-xs ltj-muted tabular-nums">
                        {items.length} {items.length === 1 ? 'item' : 'items'}
                    </span>
                </div>

                <div className="grid lg:grid-cols-12 gap-12 items-start">
                    {/* Left Unboxed Editorial Sections */}
                    <div className="lg:col-span-7 space-y-12">
                        {/* Delivery Address */}
                        <section className="space-y-5">
                            <div className="flex items-baseline justify-between border-b border-ink/15 pb-3">
                                <h2 className="font-serif text-2xl ltj-ink">Delivery Address</h2>
                                <button
                                    type="button"
                                    onClick={() => setShowNewAddress((s) => !s)}
                                    className="inline-flex items-center gap-1 min-h-11 text-base text-cobalt font-medium hover:underline cursor-pointer"
                                >
                                    <Plus className="w-3.5 h-3.5" /> {showNewAddress ? 'Cancel' : 'Add New'}
                                </button>
                            </div>

                            {addresses.length > 0 && (
                                <div className="grid sm:grid-cols-2 gap-3.5">
                                    {addresses.map((addr) => {
                                        const selected = String(data.address_id) === String(addr.id);
                                        return (
                                            <label
                                                key={addr.id}
                                                className={`block rounded-sm p-4 border cursor-pointer transition ${
                                                    selected
                                                        ? 'border-ink bg-white'
                                                        : 'border-ink/16 bg-white/75 hover:border-ink/45'
                                                }`}
                                            >
                                                <div className="flex items-start gap-2.5">
                                                    <input
                                                        type="radio"
                                                        name="address_id"
                                                        checked={selected}
                                                        onChange={() => setData('address_id', addr.id)}
                                                        className="mt-1 accent-cobalt"
                                                    />
                                                    <div className="text-xs min-w-0">
                                                        <div className="font-mono text-xs ltj-gold-ink font-semibold">
                                                            {addr.label} {addr.is_default ? '· Default' : ''}
                                                        </div>
                                                        <div className="ltj-ink font-medium mt-0.5 truncate">
                                                            {addr.recipient_name}
                                                        </div>
                                                        <div className="ltj-muted mt-0.5 leading-snug">
                                                            {addr.address_line_1}, {addr.city}, {addr.country}
                                                        </div>
                                                    </div>
                                                </div>
                                            </label>
                                        );
                                    })}
                                </div>
                            )}

                            {addresses.length === 0 && !showNewAddress && (
                                <p className="text-sm ltj-muted">
                                    No saved address yet. Add one above to continue checkout.
                                </p>
                            )}

                            {showNewAddress && (
                                <form onSubmit={saveInlineAddress} className="rounded-sm border border-ink/15 bg-white/80 p-5 space-y-3">
                                    <div className="grid sm:grid-cols-2 gap-3">
                                        <input
                                            type="text"
                                            value={addressForm.data.label}
                                            onChange={(e) => addressForm.setData('label', e.target.value)}
                                            placeholder="Label (HOME / WORK)"
                                            className="rounded-sm ltj-input-glass px-3.5 py-2.5 text-xs"
                                            required
                                        />
                                        <input
                                            type="text"
                                            value={addressForm.data.recipient_name}
                                            onChange={(e) => addressForm.setData('recipient_name', e.target.value)}
                                            placeholder="Recipient Name"
                                            className="rounded-sm ltj-input-glass px-3.5 py-2.5 text-xs"
                                            required
                                        />
                                    </div>
                                    <input
                                        type="text"
                                        value={addressForm.data.address_line_1}
                                        onChange={(e) => addressForm.setData('address_line_1', e.target.value)}
                                        placeholder="Street Address"
                                        className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-xs"
                                        required
                                    />
                                    <div className="grid sm:grid-cols-2 gap-3">
                                        <input
                                            type="text"
                                            value={addressForm.data.city}
                                            onChange={(e) => addressForm.setData('city', e.target.value)}
                                            placeholder="City"
                                            className="rounded-sm ltj-input-glass px-3.5 py-2.5 text-xs"
                                            required
                                        />
                                        <input
                                            type="text"
                                            value={addressForm.data.country}
                                            onChange={(e) => addressForm.setData('country', e.target.value)}
                                            placeholder="Country"
                                            className="rounded-sm ltj-input-glass px-3.5 py-2.5 text-xs"
                                            required
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={addressForm.processing}
                                        className="px-5 py-2  rounded-full bg-cobalt text-white text-xs font-medium hover:bg-cobalt-deep transition cursor-pointer"
                                    >
                                        Save Address
                                    </button>
                                </form>
                            )}
                        </section>

                        {/* Delivery Method */}
                        <section className="space-y-4">
                            <div className="border-b border-ink/15 pb-3">
                                <h2 className="font-serif text-2xl ltj-ink">Delivery Method</h2>
                            </div>
                            <select
                                value={data.delivery_mode}
                                onChange={(e) => setData('delivery_mode', e.target.value)}
                                className="w-full rounded-sm ltj-input-glass px-4 py-3 text-sm"
                            >
                                <option value="standard">Standard Regional (2–7 days)</option>
                                <option value="express_24h">Metropolitan Express (24h)</option>
                                <option value="outlet_collection">Outlet Collection (Same Day · Free)</option>
                                <option value="my_fashion_day">My Fashion Day (Scheduled Consolidated)</option>
                            </select>
                            {data.delivery_mode === 'my_fashion_day' && (
                                <div>
                                    <label className="block text-base mb-1.5">
                                        Preferred Delivery Date
                                    </label>
                                    <input
                                        type="date"
                                        value={data.preferred_delivery_date}
                                        onChange={(e) => setData('preferred_delivery_date', e.target.value)}
                                        className="w-full rounded-sm ltj-input-glass px-4 h-12 text-base"
                                        required
                                    />
                                </div>
                            )}
                        </section>

                        {/* Rewards & Credit */}
                        <section className="space-y-4">
                            <div className="border-b border-ink/15 pb-3">
                                <h2 className="font-serif text-2xl ltj-ink">Redeem Rewards</h2>
                            </div>
                            <div>
                                <label className="block text-base mb-2">
                                    LTJ Points (100 pts = $1 · Max {maxPointsRedeemable.toLocaleString()} pts)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    max={maxPointsRedeemable}
                                    step="100"
                                    value={data.points_to_redeem}
                                    onChange={(e) =>
                                        setData(
                                            'points_to_redeem',
                                            Math.min(maxPointsRedeemable, Number(e.target.value || 0))
                                        )
                                    }
                                    className="w-full sm:max-w-xs rounded-sm ltj-input-glass px-4 h-12 text-base font-mono"
                                />
                            </div>
                            {availableCredit > 0 && (
                                <label className="inline-flex items-center gap-2.5 text-sm ltj-ink cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.use_anniversary_credit}
                                        onChange={(e) => setData('use_anniversary_credit', e.target.checked)}
                                        className="accent-cobalt"
                                    />
                                    Apply Store Credit ({fmt(availableCredit)} available)
                                </label>
                            )}
                        </section>
                    </div>

                    {/* Right Sticky Editorial Summary Rail */}
                    <form onSubmit={submit} className="lg:col-span-5 lg:sticky lg:top-24">
                        <div className="rounded-sm border border-ink/16 bg-white/88 p-7 space-y-6">
                            <h2 className="font-serif text-2xl ltj-ink border-b border-ink/12 pb-3">
                                Order Summary
                            </h2>

                            {/* Mini Line Items */}
                            <div className="divide-y divide-ink/10 max-h-60 overflow-y-auto pr-1">
                                {items.map((item) => {
                                    const thumb = item.product?.thumbnail_url || item.product?.image_url || null;
                                    return (
                                        <div key={item.id} className="py-3 first:pt-0 flex items-center gap-3.5 text-sm">
                                            <div className="w-12 aspect-[4/5] shrink-0 overflow-hidden rounded-sm bg-fog">
                                                {thumb && (
                                                    <img
                                                        src={thumb}
                                                        alt={item.product?.name || 'Item'}
                                                        className="w-full h-full object-cover"
                                                    />
                                                )}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="font-serif text-sm ltj-ink truncate">
                                                    {item.product?.name}
                                                </div>
                                                <div className="text-xs ltj-muted">
                                                    Qty {item.quantity}
                                                    {variantSummary(item.customization_snapshot) ? ` · ${variantSummary(item.customization_snapshot)}` : ''}
                                                </div>
                                                {item.customization_snapshot?.monogram && (
                                                    <div className="text-xs font-serif italic ltj-gold-ink">
                                                        Monogram: {item.customization_snapshot.monogram}
                                                    </div>
                                                )}
                                            </div>
                                            <span className="font-mono text-xs font-medium ltj-ink tabular-nums shrink-0">
                                                {fmt(Number(item.unit_price) * item.quantity)}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Totals Breakdown */}
                            <div className="space-y-2.5 text-sm border-y border-ink/12 py-4">
                                <div className="flex justify-between ltj-muted">
                                    <span>Subtotal</span>
                                    <span className="font-medium ltj-ink tabular-nums">{fmt(baseSubtotal)}</span>
                                </div>
                                {couponDiscount > 0 && (
                                    <div className="flex justify-between text-ink font-medium">
                                        <span>Code ({pricing?.applied_coupon?.code})</span>
                                        <span className="tabular-nums">-{fmt(couponDiscount)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between ltj-muted">
                                    <span>Delivery</span>
                                    <span className={`font-medium tabular-nums ${baseDelivery === 0 ? 'text-ink' : 'ltj-ink'}`}>
                                        {baseDelivery === 0 ? 'Complimentary' : fmt(baseDelivery)}
                                    </span>
                                </div>
                                {pointsDiscount > 0 && (
                                    <div className="flex justify-between ltj-gold-ink font-medium">
                                        <span>Points ({data.points_to_redeem})</span>
                                        <span className="tabular-nums">-{fmt(pointsDiscount)}</span>
                                    </div>
                                )}
                                {creditUsed > 0 && (
                                    <div className="flex justify-between text-ink font-medium">
                                        <span>Store Credit</span>
                                        <span className="tabular-nums">-{fmt(creditUsed)}</span>
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-between items-baseline">
                                <span className="text-xs ltj-muted">Total</span>
                                <span className="font-serif text-3xl ltj-ink tabular-nums">{fmt(total)}</span>
                            </div>

                            <div className="flex items-start gap-2.5 text-xs text-ink">
                                <HeartHandshake className="w-4 h-4 shrink-0 mt-0.5 text-ink" />
                                <span>A verified Buy One, Give One contribution ID is generated with your order.</span>
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5  rounded-full bg-cobalt text-white text-base font-medium hover:bg-cobalt-deep disabled:opacity-50 transition cursor-pointer whitespace-nowrap"
                            >
                                {processing ? 'Processing...' : `Place Order · ${fmt(total)}`}
                                {!processing && <ArrowRight className="w-3.5 h-3.5" />}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
