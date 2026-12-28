import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Box, Check, Heart, Minus, PenTool, Plus, ShieldCheck, ShoppingBag, Sparkles, Star, Tag } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import GarmentShowcase3DModal from '@/Components/3d/GarmentShowcase3DModal';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import MotionReveal from '@/Components/ui/MotionReveal';
import ProductVisualStage from '@/Components/ui/ProductVisualStage';

export default function ProductDetail({ product, availableCoupons = [], relatedProducts = [] }) {
    const { auth, currency, wishlistProductIds = [] } = usePage().props;
    const rate = currency?.rate || 1;
    const symbol = currency?.symbol || '$';

    const variants = product?.variants || [];
    const [selectedVariantId, setSelectedVariantId] = useState(variants[0]?.id ?? null);
    const [quantity, setQuantity] = useState(1);
    const [monogram, setMonogram] = useState('');
    const [addedFeedback, setAddedFeedback] = useState(false);
    const [showcaseOpen, setShowcaseOpen] = useState(false);

    const reviewForm = useForm({
        rating: 5,
        title: '',
        body: '',
    });

    const selectedVariant = variants.find((v) => v.id === selectedVariantId) || null;
    const basePrice = Number(product.final_price ?? product.base_price ?? 0);
    const unitPrice = Math.max(0, basePrice + Number(selectedVariant?.price_adjustment || 0));
    const isWishlisted = wishlistProductIds.includes(product.id);

    const submitToCart = (buyNow = false) => {
        router.post(
            '/cart',
            {
                product_id: product.id,
                quantity,
                variant_id: selectedVariant?.id || null,
                personalization_text: monogram.trim() || null,
                buy_now: buyNow,
            },
            {
                preserveScroll: !buyNow,
                onSuccess: () => {
                    if (!buyNow) {
                        setAddedFeedback(true);
                        setTimeout(() => setAddedFeedback(false), 1600);
                    }
                },
            }
        );
    };

    const toggleWishlist = () => {
        if (!auth?.user) {
            router.visit('/login');
            return;
        }
        router.post(`/wishlist/${product.id}/toggle`, {}, { preserveScroll: true });
    };

    const applyCoupon = (couponId) => {
        router.post('/cart/coupon', { coupon_id: couponId }, { preserveScroll: true });
    };

    const submitReview = (e) => {
        e.preventDefault();
        if (!auth?.user) {
            router.visit('/login');
            return;
        }
        reviewForm.post(`/products/${product.id}/reviews`, {
            preserveScroll: true,
            onSuccess: () => reviewForm.reset('title', 'body'),
        });
    };

    return (
        <AppLayout>
            <Head title={product.name} />

            <div className="max-w-7xl mx-auto px-6 py-12 md:py-16 space-y-16">
                {/* Back Navigation & 3D View */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <Link
                        href="/shop"
                        className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-[#B4ADA2] hover:text-[#E7C888] transition"
                    >
                        <ArrowLeft className="w-4 h-4" /> Back to Catalog
                    </Link>

                    <div className="flex items-center gap-2.5">
                        <GlassButton type="button" variant="glass" size="sm" onClick={() => setShowcaseOpen(true)}>
                            <Box className="w-3.5 h-3.5 text-[#E7C888]" /> 3D Glass View
                        </GlassButton>
                        <button
                            type="button"
                            onClick={toggleWishlist}
                            className={`w-9 h-9 rounded-full border flex items-center justify-center transition cursor-pointer ${
                                isWishlisted
                                    ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                                    : 'ltj-glass-panel border-white/15 text-[#B4ADA2] hover:text-rose-300'
                            }`}
                            aria-label="Toggle wishlist"
                        >
                            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                        </button>
                    </div>
                </div>

                {/* Main Split PDP Stage */}
                <div className="grid lg:grid-cols-12 gap-10 items-start">
                    <MotionReveal className="lg:col-span-6 space-y-4">
                        <ProductVisualStage
                            product={product}
                            heightClass="h-[380px] sm:h-[460px]"
                            badge={product.tier === 'prestige' ? 'PRESTIGE COUTURE' : 'FAST EDITION'}
                        />

                        {product.brand_locked_config && Object.keys(product.brand_locked_config).length > 0 && (
                            <GlassCard variant="well" className="p-5 grid sm:grid-cols-2 gap-3">
                                {Object.entries(product.brand_locked_config).map(([key, val]) => (
                                    <div key={key}>
                                        <div className="font-mono text-[10px] uppercase tracking-wider text-[#B4ADA2]">
                                            {key.replaceAll('_', ' ')}
                                        </div>
                                        <div className="text-xs font-medium text-[#F5EFE6] mt-0.5">{String(val)}</div>
                                    </div>
                                ))}
                            </GlassCard>
                        )}
                    </MotionReveal>

                    <MotionReveal delayMs={80} className="lg:col-span-6">
                        <GlassCard variant={product.tier === 'prestige' ? 'prestige' : 'elevated'} className="p-7 md:p-9 space-y-6">
                            <div>
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#E7C888]">
                                        {product.collection?.name || 'La Toya FAST'} · {product.sku}
                                    </span>
                                    <span className="inline-flex items-center gap-1 font-mono text-xs text-[#E7C888]">
                                        <Star className="w-3.5 h-3.5 fill-current" />
                                        {Number(product.avg_rating || 5).toFixed(1)}
                                        <span className="text-[#B4ADA2]">({product.reviews_count || 0} reviews)</span>
                                    </span>
                                </div>
                                <h1 className="font-serif text-3xl sm:text-4xl text-[#F5EFE6]">{product.name}</h1>
                                <p className="mt-3 text-sm text-[#B4ADA2] leading-relaxed">{product.description}</p>
                            </div>

                            {/* Price & Quantity Stepper */}
                            <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-white/10">
                                <div>
                                    <div className="font-serif text-3xl text-[#E7C888]">
                                        {symbol}
                                        {(unitPrice * rate).toLocaleString(undefined, {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                        })}
                                    </div>
                                    <div className="font-mono text-[11px] text-[#B4ADA2] mt-0.5">
                                        {product.stock_qty} in stock · Free shipping over $60
                                    </div>
                                </div>

                                <div className="inline-flex items-center gap-2 rounded-full ltj-glass-well p-1.5 border border-white/10">
                                    <button
                                        type="button"
                                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                        className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-[#F5EFE6] cursor-pointer"
                                        aria-label="Decrease quantity"
                                    >
                                        <Minus className="w-3.5 h-3.5" />
                                    </button>
                                    <span className="w-8 text-center font-mono text-sm font-semibold text-[#F5EFE6]">
                                        {quantity}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                                        className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-[#F5EFE6] cursor-pointer"
                                        aria-label="Increase quantity"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>

                            {/* Variant Size & Color Selector */}
                            {variants.length > 0 && (
                                <div className="space-y-2.5">
                                    <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B4ADA2]">
                                        Select Size & Finish
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {variants.map((variant) => {
                                            const active = variant.id === selectedVariant?.id;
                                            return (
                                                <button
                                                    key={variant.id}
                                                    type="button"
                                                    onClick={() => setSelectedVariantId(variant.id)}
                                                    className={`px-3.5 py-2 rounded-xl text-xs font-mono flex items-center gap-2 border transition cursor-pointer ${
                                                        active
                                                            ? 'ltj-glass-prestige border-[#E7C888] text-[#F5EFE6]'
                                                            : 'ltj-glass-well border-white/10 text-[#B4ADA2] hover:text-[#F5EFE6]'
                                                    }`}
                                                >
                                                    {variant.color?.hex_code && (
                                                        <span
                                                            className="w-3 h-3 rounded-full border border-white/40"
                                                            style={{ backgroundColor: variant.color.hex_code }}
                                                        />
                                                    )}
                                                    <span>{variant.size?.name || 'One Size'}</span>
                                                    {variant.color?.name && <span className="opacity-70">· {variant.color.name}</span>}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Monogram Personalization Plate */}
                            <div className="ltj-glass-well rounded-2xl p-4 space-y-2.5 border border-[#E7C888]/20">
                                <label className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#E7C888] flex items-center gap-1.5">
                                    <PenTool className="w-3.5 h-3.5" /> Personalization Plate (Optional Monogram)
                                </label>
                                <div className="flex items-center gap-3">
                                    <input
                                        type="text"
                                        maxLength={32}
                                        value={monogram}
                                        onChange={(e) => setMonogram(e.target.value)}
                                        placeholder="Enter your name or initials..."
                                        className="flex-1 rounded-xl ltj-input-glass px-3.5 py-2 text-xs font-mono"
                                    />
                                    {monogram.trim() && (
                                        <span className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#A87E37] via-[#F4DCA7] to-[#E7C888] text-[#111114] font-serif italic text-xs font-semibold shadow-md">
                                            {monogram.trim()}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Clippable Coupon Tickets */}
                            {availableCoupons.length > 0 && (
                                <div className="space-y-2.5">
                                    <div className="flex items-center justify-between">
                                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B4ADA2] flex items-center gap-1.5">
                                            <Tag className="w-3.5 h-3.5 text-[#E7C888]" /> Available Coupons
                                        </span>
                                        {!auth?.user && (
                                            <span className="font-mono text-[10px] text-[#B4ADA2]">Tap ticket to arm in bag</span>
                                        )}
                                    </div>
                                    <div className="flex gap-2.5 overflow-x-auto pb-1">
                                        {availableCoupons.map((coupon) => (
                                            <button
                                                key={coupon.id}
                                                type="button"
                                                onClick={() => applyCoupon(coupon.id)}
                                                className="shrink-0 rounded-xl border border-dashed border-[#E7C888]/45 bg-[#E7C888]/10 hover:bg-[#E7C888]/20 px-3.5 py-2 text-left transition cursor-pointer"
                                            >
                                                <div className="font-mono text-xs font-bold text-[#F4DCA7]">
                                                    {coupon.badge_text || coupon.code}
                                                </div>
                                                <div className="text-[10px] text-[#B4ADA2] max-w-[140px] truncate">
                                                    {coupon.subtitle || coupon.title}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Buy Now + Add to Bag Actions */}
                            <div className="grid sm:grid-cols-2 gap-3 pt-1">
                                <GlassButton
                                    type="button"
                                    variant="primary"
                                    size="lg"
                                    onClick={() => submitToCart(true)}
                                    className="w-full"
                                >
                                    Buy Now <ArrowRight className="w-4 h-4" />
                                </GlassButton>
                                <GlassButton
                                    type="button"
                                    variant={addedFeedback ? 'emerald' : 'glass'}
                                    size="lg"
                                    onClick={() => submitToCart(false)}
                                    className="w-full"
                                >
                                    {addedFeedback ? (
                                        <>
                                            <Check className="w-4 h-4 ltj-tick-in" /> Added to Bag
                                        </>
                                    ) : (
                                        <>
                                            <ShoppingBag className="w-4 h-4 text-[#E7C888]" /> Add to Bag
                                        </>
                                    )}
                                </GlassButton>
                            </div>
                        </GlassCard>
                    </MotionReveal>
                </div>

                {/* Verified Reviews Section */}
                <section className="grid lg:grid-cols-12 gap-8 items-start">
                    <GlassCard className="lg:col-span-7 p-7 space-y-5">
                        <div className="flex items-center justify-between">
                            <h2 className="font-serif text-2xl text-[#F5EFE6]">Verified Reviews</h2>
                            <span className="font-mono text-xs text-[#E7C888]">
                                ★ {Number(product.avg_rating || 5).toFixed(1)} · {product.reviews_count || 0} total
                            </span>
                        </div>

                        <div className="space-y-3">
                            {(product.reviews || []).map((rev) => (
                                <div key={rev.id} className="rounded-2xl ltj-glass-well p-4 space-y-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <span className="font-serif text-sm text-[#F5EFE6]">
                                                {rev.user?.name || 'LTJ Member'}
                                            </span>
                                            {rev.is_verified_purchase && (
                                                <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-emerald-300 bg-emerald-500/15 px-2 py-0.5 rounded-full">
                                                    <ShieldCheck className="w-2.5 h-2.5" /> Verified Buyer
                                                </span>
                                            )}
                                        </div>
                                        <span className="font-mono text-xs text-[#E7C888]">
                                            {'★'.repeat(rev.rating)}
                                        </span>
                                    </div>
                                    {rev.title && <div className="text-xs font-semibold text-[#F5EFE6]">{rev.title}</div>}
                                    <p className="text-xs text-[#B4ADA2] leading-relaxed">{rev.body}</p>
                                </div>
                            ))}
                            {(!product.reviews || product.reviews.length === 0) && (
                                <p className="text-sm text-[#B4ADA2]">Be the first collector to review this silhouette.</p>
                            )}
                        </div>
                    </GlassCard>

                    <GlassCard variant="prestige" className="lg:col-span-5 p-7">
                        <h3 className="font-serif text-xl text-[#F5EFE6] flex items-center gap-2 mb-4">
                            <Sparkles className="w-4 h-4 text-[#E7C888]" /> Write a Review
                        </h3>
                        <form onSubmit={submitReview} className="space-y-3.5">
                            <div>
                                <label className="block font-mono text-[10px] uppercase tracking-wider text-[#B4ADA2] mb-1.5">
                                    Rating
                                </label>
                                <div className="flex gap-1.5">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => reviewForm.setData('rating', star)}
                                            className={`px-3 py-1.5 rounded-lg font-mono text-xs border cursor-pointer transition ${
                                                reviewForm.data.rating >= star
                                                    ? 'bg-[#E7C888]/20 border-[#E7C888] text-[#F4DCA7]'
                                                    : 'ltj-glass-well border-white/10 text-[#B4ADA2]'
                                            }`}
                                        >
                                            {star} ★
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <input
                                type="text"
                                value={reviewForm.data.title}
                                onChange={(e) => reviewForm.setData('title', e.target.value)}
                                placeholder="Headline (e.g., Impeccable tailoring)"
                                className="w-full rounded-xl ltj-input-glass px-3.5 py-2 text-xs"
                            />
                            <textarea
                                rows={3}
                                value={reviewForm.data.body}
                                onChange={(e) => reviewForm.setData('body', e.target.value)}
                                placeholder="Share fit notes, fabric texture, or customization feedback..."
                                className="w-full rounded-xl ltj-input-glass px-3.5 py-2 text-xs"
                                required
                            />
                            {reviewForm.errors.body && (
                                <p className="text-xs text-rose-300">{reviewForm.errors.body}</p>
                            )}
                            <GlassButton type="submit" variant="primary" size="md" disabled={reviewForm.processing} className="w-full">
                                {auth?.user ? 'Publish Review' : 'Sign In to Review'}
                            </GlassButton>
                        </form>
                    </GlassCard>
                </section>

                {/* Related Pieces */}
                {relatedProducts.length > 0 && (
                    <section>
                        <h2 className="font-serif text-2xl text-[#F5EFE6] mb-5">Pair With</h2>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                            {relatedProducts.map((rel) => (
                                <Link key={rel.id} href={`/products/${rel.slug}`} className="group block">
                                    <GlassCard interactive className="p-4 space-y-3">
                                        <ProductVisualStage product={rel} heightClass="h-36" />
                                        <div className="font-serif text-base text-[#F5EFE6] truncate group-hover:text-[#E7C888]">
                                            {rel.name}
                                        </div>
                                        <div className="font-mono text-xs text-[#E7C888]">
                                            {symbol}
                                            {(Number(rel.base_price) * rate).toFixed(2)}
                                        </div>
                                    </GlassCard>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </div>

            <GarmentShowcase3DModal
                open={showcaseOpen}
                onClose={() => setShowcaseOpen(false)}
                item={{
                    badge: '3D Couture Inspect',
                    title: product.name,
                    subtitle: `${product.sku} · ${product.collection?.name || 'La Toya FAST'}`,
                    tier: product.tier,
                    specs: [
                        ['Edition', product.tier === 'prestige' ? 'Prestige Couture' : 'Every 45 FAST'],
                        ['Valuation', `$${Number(product.base_price).toFixed(2)} USD`],
                        ['Monogram', monogram.trim() || 'Optional Custom Plate'],
                        ['Availability', `${product.stock_qty} remaining`],
                    ],
                }}
            />
        </AppLayout>
    );
}
