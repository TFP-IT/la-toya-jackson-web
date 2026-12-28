import { Head, router } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import MotionReveal from '@/Components/ui/MotionReveal';
import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';

export default function Cart({ items = [], subtotal = 0 }) {
    const updateQty = (id, quantity) => {
        router.patch(`/cart/${id}`, { quantity }, { preserveScroll: true });
    };

    const removeItem = (id) => {
        router.delete(`/cart/${id}`, { preserveScroll: true });
    };

    return (
        <AppLayout>
            <Head title="Shopping Bag" />

            <div className="max-w-5xl mx-auto px-6 py-16">
                <div className="mb-8">
                    <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#E7C888]">
                        Order Preparation
                    </span>
                    <h1 className="mt-2 font-serif text-4xl text-[#F5EFE6]">Your Shopping Bag</h1>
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
                    <div className="grid lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-4">
                            {items.map((item, idx) => (
                                <MotionReveal key={item.id} delayMs={Math.min(idx * 55, 275)}>
                                    <GlassCard interactive className="p-5">
                                        <div className="flex items-center justify-between gap-4">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-[10px] font-mono uppercase text-[#E7C888]">
                                                        {item.product?.sku}
                                                    </span>
                                                    {item.bargain_offer_id && (
                                                        <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-200">
                                                            Accepted Offer
                                                        </span>
                                                    )}
                                                </div>
                                                <h3 className="font-serif text-lg text-[#F5EFE6] mt-0.5">
                                                    {item.product?.name}
                                                </h3>
                                                <div className="font-mono text-xs text-[#B4ADA2] mt-0.5">
                                                    ${Number(item.unit_price).toFixed(2)} each
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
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

                        <MotionReveal delayMs={100}>
                            <GlassCard variant="prestige" className="p-6 h-fit">
                                <h2 className="font-serif text-xl text-[#F5EFE6] mb-4">Order Summary</h2>
                                <div className="flex justify-between text-sm text-[#B4ADA2] mb-2">
                                    <span>Subtotal</span>
                                    <span className="font-mono font-semibold text-[#F5EFE6]">
                                        ${Number(subtotal).toFixed(2)}
                                    </span>
                                </div>
                                <div className="ltj-glass-emerald rounded-xl p-3 my-4 text-xs text-emerald-200">
                                    Includes 1 verified Buy One, Give One garment allocation at checkout.
                                </div>
                                <GlassButton href="/checkout" variant="primary" size="lg" className="w-full">
                                    Proceed to Checkout <ArrowRight className="w-4 h-4" />
                                </GlassButton>
                            </GlassCard>
                        </MotionReveal>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
