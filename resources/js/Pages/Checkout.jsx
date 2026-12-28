import { Head, router, useForm } from '@inertiajs/react';
import { Award, Coins, HeartHandshake, MapPin, Plus, Truck } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import MotionReveal from '@/Components/ui/MotionReveal';

export default function Checkout({
    items = [],
    subtotal = 0,
    pricing = {},
    addresses = [],
    maxPointsRedeemable = 0,
    availableCredit = 0,
}) {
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

            <div className="max-w-4xl mx-auto px-6 py-16">
                <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#E7C888]">
                    Order Review
                </span>
                <h1 className="mt-2 font-serif text-4xl text-[#F5EFE6] mb-8">Checkout</h1>

                <div className="grid md:grid-cols-2 gap-8">
                    <MotionReveal className="space-y-6">
                        <GlassCard className="p-6">
                            <h2 className="font-serif text-xl text-[#F5EFE6] mb-4">Items ({items.length})</h2>
                            <div className="space-y-3">
                                {items.map((item) => (
                                    <div key={item.id} className="flex justify-between text-sm gap-3">
                                        <div>
                                            <span className="text-[#B4ADA2]">
                                                {item.product?.name} × {item.quantity}
                                            </span>
                                            {item.customization_snapshot?.monogram && (
                                                <span className="block font-mono text-[10px] text-[#E7C888]">
                                                    Engraving: {item.customization_snapshot.monogram}
                                                </span>
                                            )}
                                        </div>
                                        <span className="font-mono text-[#F5EFE6] font-medium">
                                            ${(Number(item.unit_price) * item.quantity).toFixed(2)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </GlassCard>

                        {/* Delivery Address Picker */}
                        <GlassCard className="p-6 space-y-4">
                            <div className="flex items-center justify-between gap-2">
                                <h2 className="font-serif text-xl text-[#F5EFE6] flex items-center gap-2">
                                    <MapPin className="w-4 h-4 text-[#E7C888]" /> Delivery Address
                                </h2>
                                <button
                                    type="button"
                                    onClick={() => setShowNewAddress((s) => !s)}
                                    className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#E7C888] hover:underline cursor-pointer"
                                >
                                    <Plus className="w-3 h-3" /> Add New
                                </button>
                            </div>

                            {addresses.length > 0 && (
                                <div className="space-y-2.5">
                                    {addresses.map((addr) => (
                                        <label
                                            key={addr.id}
                                            className={`block rounded-xl p-3 border cursor-pointer transition ${
                                                String(data.address_id) === String(addr.id)
                                                    ? 'ltj-glass-prestige border-[#E7C888]'
                                                    : 'ltj-glass-well border-white/10'
                                            }`}
                                        >
                                            <div className="flex items-start gap-2.5">
                                                <input
                                                    type="radio"
                                                    name="address_id"
                                                    checked={String(data.address_id) === String(addr.id)}
                                                    onChange={() => setData('address_id', addr.id)}
                                                    className="mt-1"
                                                />
                                                <div className="text-xs">
                                                    <div className="font-mono uppercase text-[#E7C888] font-semibold">
                                                        {addr.label} {addr.is_default && '· Default'}
                                                    </div>
                                                    <div className="text-[#F5EFE6] font-medium mt-0.5">
                                                        {addr.recipient_name}
                                                    </div>
                                                    <div className="text-[#B4ADA2]">
                                                        {addr.address_line_1}, {addr.city}, {addr.country}
                                                    </div>
                                                </div>
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            )}

                            {addresses.length === 0 && !showNewAddress && (
                                <p className="text-xs text-[#B4ADA2]">
                                    No saved delivery address yet. Add one below or manage addresses in your Account tab.
                                </p>
                            )}

                            {showNewAddress && (
                                <form onSubmit={saveInlineAddress} className="pt-2 border-t border-white/10 space-y-2.5">
                                    <div className="grid grid-cols-2 gap-2">
                                        <input
                                            type="text"
                                            value={addressForm.data.label}
                                            onChange={(e) => addressForm.setData('label', e.target.value)}
                                            placeholder="Label (HOME / WORK)"
                                            className="rounded-xl ltj-input-glass px-3 py-2 text-xs"
                                            required
                                        />
                                        <input
                                            type="text"
                                            value={addressForm.data.recipient_name}
                                            onChange={(e) => addressForm.setData('recipient_name', e.target.value)}
                                            placeholder="Recipient Name"
                                            className="rounded-xl ltj-input-glass px-3 py-2 text-xs"
                                            required
                                        />
                                    </div>
                                    <input
                                        type="text"
                                        value={addressForm.data.address_line_1}
                                        onChange={(e) => addressForm.setData('address_line_1', e.target.value)}
                                        placeholder="Street Address"
                                        className="w-full rounded-xl ltj-input-glass px-3 py-2 text-xs"
                                        required
                                    />
                                    <div className="grid grid-cols-2 gap-2">
                                        <input
                                            type="text"
                                            value={addressForm.data.city}
                                            onChange={(e) => addressForm.setData('city', e.target.value)}
                                            placeholder="City"
                                            className="rounded-xl ltj-input-glass px-3 py-2 text-xs"
                                            required
                                        />
                                        <input
                                            type="text"
                                            value={addressForm.data.country}
                                            onChange={(e) => addressForm.setData('country', e.target.value)}
                                            placeholder="Country"
                                            className="rounded-xl ltj-input-glass px-3 py-2 text-xs"
                                            required
                                        />
                                    </div>
                                    <GlassButton type="submit" variant="glass" size="sm" disabled={addressForm.processing}>
                                        Save Address
                                    </GlassButton>
                                </form>
                            )}
                        </GlassCard>

                        <GlassCard variant="prestige" className="p-6 space-y-4">
                            <h2 className="font-serif text-xl text-[#F5EFE6] flex items-center gap-2">
                                <Coins className="w-5 h-5 text-[#E7C888]" /> Redeem Rewards
                            </h2>
                            <div>
                                <label className="block text-xs text-[#B4ADA2] mb-1.5">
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
                                    className="w-full rounded-xl ltj-input-glass px-4 py-2 text-sm font-mono"
                                />
                            </div>
                            {availableCredit > 0 && (
                                <label className="flex items-center gap-2.5 text-sm text-[#F5EFE6] cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.use_anniversary_credit}
                                        onChange={(e) => setData('use_anniversary_credit', e.target.checked)}
                                    />
                                    <Award className="w-4 h-4 text-[#E7C888]" />
                                    Apply Store Credit (${availableCredit.toFixed(2)} available)
                                </label>
                            )}
                        </GlassCard>

                        <GlassCard className="p-6 space-y-4">
                            <h2 className="font-serif text-xl text-[#F5EFE6] flex items-center gap-2">
                                <Truck className="w-4 h-4 text-[#E7C888]" /> Delivery Method
                            </h2>
                            <select
                                value={data.delivery_mode}
                                onChange={(e) => setData('delivery_mode', e.target.value)}
                                className="w-full rounded-xl ltj-input-glass px-4 py-2.5 text-sm"
                            >
                                <option value="standard">Standard Regional (2–7 days)</option>
                                <option value="express_24h">Metropolitan Express (24h)</option>
                                <option value="outlet_collection">Outlet Collection (Same Day · Free)</option>
                                <option value="my_fashion_day">My Fashion Day (Scheduled Consolidated)</option>
                            </select>
                            {data.delivery_mode === 'my_fashion_day' && (
                                <div>
                                    <label className="block text-xs text-[#B4ADA2] mb-1.5">
                                        Preferred Delivery Date
                                    </label>
                                    <input
                                        type="date"
                                        value={data.preferred_delivery_date}
                                        onChange={(e) => setData('preferred_delivery_date', e.target.value)}
                                        className="w-full rounded-xl ltj-input-glass px-4 py-2 text-sm"
                                        required
                                    />
                                </div>
                            )}
                        </GlassCard>
                    </MotionReveal>

                    <MotionReveal delayMs={100}>
                        <form onSubmit={submit}>
                            <GlassCard variant="elevated" className="p-6 h-fit space-y-4">
                                <h2 className="font-serif text-2xl text-[#F5EFE6]">Payment Summary</h2>
                                <div className="space-y-2 text-sm border-b border-white/10 pb-4">
                                    <div className="flex justify-between text-[#B4ADA2]">
                                        <span>Subtotal</span>
                                        <span className="font-mono text-[#F5EFE6]">${baseSubtotal.toFixed(2)}</span>
                                    </div>
                                    {couponDiscount > 0 && (
                                        <div className="flex justify-between text-emerald-300">
                                            <span>Coupon ({pricing?.applied_coupon?.code})</span>
                                            <span className="font-mono">-${couponDiscount.toFixed(2)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-[#B4ADA2]">
                                        <span>Delivery Fee</span>
                                        <span className={`font-mono ${baseDelivery === 0 ? 'text-emerald-300' : 'text-[#F5EFE6]'}`}>
                                            {baseDelivery === 0 ? 'FREE' : `$${baseDelivery.toFixed(2)}`}
                                        </span>
                                    </div>
                                    {pointsDiscount > 0 && (
                                        <div className="flex justify-between text-[#E7C888]">
                                            <span>LTJ Points ({data.points_to_redeem} pts)</span>
                                            <span className="font-mono">-${pointsDiscount.toFixed(2)}</span>
                                        </div>
                                    )}
                                    {creditUsed > 0 && (
                                        <div className="flex justify-between text-emerald-300">
                                            <span>Store Credit</span>
                                            <span className="font-mono">-${creditUsed.toFixed(2)}</span>
                                        </div>
                                    )}
                                </div>
                                <div className="flex justify-between text-xl font-semibold text-[#F5EFE6]">
                                    <span>Total</span>
                                    <span className="font-mono text-[#E7C888]">${total.toFixed(2)}</span>
                                </div>
                                <div className="ltj-glass-emerald flex items-start gap-2 rounded-xl p-3.5 text-xs text-emerald-200">
                                    <HeartHandshake className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-300" />
                                    <span>
                                        A verified Buy One, Give One contribution ID is generated with your order.
                                    </span>
                                </div>
                                <GlassButton type="submit" variant="primary" size="lg" disabled={processing} className="w-full">
                                    {processing ? 'Processing...' : `Place Order ($${total.toFixed(2)})`}
                                </GlassButton>
                            </GlassCard>
                        </form>
                    </MotionReveal>
                </div>
            </div>
        </AppLayout>
    );
}
