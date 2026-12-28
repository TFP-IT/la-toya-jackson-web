import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import { Award, Coins, HeartHandshake } from 'lucide-react';

export default function Checkout({ items = [], subtotal = 0, maxPointsRedeemable = 0, availableCredit = 0 }) {
    const { data, setData, post, processing } = useForm({
        points_to_redeem: 0,
        use_anniversary_credit: false,
        delivery_mode: 'standard',
        preferred_delivery_date: '',
    });

    const pointsDiscount = Math.min(subtotal, Number(data.points_to_redeem || 0) / 100);
    const afterPoints = Math.max(0, subtotal - pointsDiscount);
    const creditUsed = data.use_anniversary_credit ? Math.min(availableCredit, afterPoints) : 0;
    const total = Math.max(0, afterPoints - creditUsed);

    const submit = (e) => {
        e.preventDefault();
        post('/checkout');
    };

    return (
        <AppLayout>
            <Head title="Checkout" />

            <div className="max-w-4xl mx-auto px-6 py-16">
                <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#72532B]">
                    Order Review
                </span>
                <h1 className="mt-2 font-serif text-4xl text-[#161618] mb-8">Checkout</h1>

                <form onSubmit={submit} className="grid md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                        <GlassCard className="p-6">
                            <h2 className="font-serif text-xl text-[#161618] mb-4">Items ({items.length})</h2>
                            <div className="space-y-3">
                                {items.map((item) => (
                                    <div key={item.id} className="flex justify-between text-sm">
                                        <span className="text-[#5E5B55]">
                                            {item.product?.name} × {item.quantity}
                                        </span>
                                        <span className="font-mono text-[#161618] font-medium">
                                            ${(Number(item.unit_price) * item.quantity).toFixed(2)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </GlassCard>

                        <GlassCard variant="prestige" className="p-6 space-y-4">
                            <h2 className="font-serif text-xl text-[#161618] flex items-center gap-2">
                                <Coins className="w-5 h-5 text-[#8C6A3D]" /> Redeem Rewards
                            </h2>
                            <div>
                                <label className="block text-xs text-[#5E5B55] mb-1.5">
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
                                <label className="flex items-center gap-2.5 text-sm text-[#161618] cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.use_anniversary_credit}
                                        onChange={(e) => setData('use_anniversary_credit', e.target.checked)}
                                    />
                                    <Award className="w-4 h-4 text-[#8C6A3D]" />
                                    Apply Store Credit (${availableCredit.toFixed(2)} available)
                                </label>
                            )}
                        </GlassCard>

                        <GlassCard className="p-6 space-y-4">
                            <h2 className="font-serif text-xl text-[#161618]">Delivery Method</h2>
                            <select
                                value={data.delivery_mode}
                                onChange={(e) => setData('delivery_mode', e.target.value)}
                                className="w-full rounded-xl ltj-input-glass px-4 py-2.5 text-sm"
                            >
                                <option value="standard">Standard Regional (2–7 days)</option>
                                <option value="express_24h">Metropolitan Express (24h)</option>
                                <option value="outlet_collection">Outlet Collection (Same Day)</option>
                                <option value="my_fashion_day">My Fashion Day (Scheduled Consolidated)</option>
                            </select>
                            {data.delivery_mode === 'my_fashion_day' && (
                                <div>
                                    <label className="block text-xs text-[#5E5B55] mb-1.5">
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
                    </div>

                    <GlassCard variant="elevated" className="p-6 h-fit space-y-4">
                        <h2 className="font-serif text-2xl text-[#161618]">Payment Summary</h2>
                        <div className="space-y-2 text-sm border-b border-[#161618]/10 pb-4">
                            <div className="flex justify-between text-[#5E5B55]">
                                <span>Subtotal</span>
                                <span className="font-mono text-[#161618]">${subtotal.toFixed(2)}</span>
                            </div>
                            {pointsDiscount > 0 && (
                                <div className="flex justify-between text-[#72532B]">
                                    <span>LTJ Points ({data.points_to_redeem} pts)</span>
                                    <span className="font-mono">-${pointsDiscount.toFixed(2)}</span>
                                </div>
                            )}
                            {creditUsed > 0 && (
                                <div className="flex justify-between text-[#1E4D3B]">
                                    <span>Store Credit</span>
                                    <span className="font-mono">-${creditUsed.toFixed(2)}</span>
                                </div>
                            )}
                        </div>
                        <div className="flex justify-between text-xl font-semibold text-[#161618]">
                            <span>Total</span>
                            <span className="font-mono">${total.toFixed(2)}</span>
                        </div>
                        <div className="ltj-glass-emerald flex items-start gap-2 rounded-xl p-3.5 text-xs text-[#1E4D3B]">
                            <HeartHandshake className="w-4 h-4 flex-shrink-0 mt-0.5" />
                            <span>
                                A verified Buy One, Give One contribution ID is generated with your order.
                            </span>
                        </div>
                        <GlassButton type="submit" variant="primary" size="lg" disabled={processing} className="w-full">
                            {processing ? 'Processing...' : `Place Order ($${total.toFixed(2)})`}
                        </GlassButton>
                    </GlassCard>
                </form>
            </div>
        </AppLayout>
    );
}
