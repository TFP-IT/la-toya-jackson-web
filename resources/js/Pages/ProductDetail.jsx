import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Box, Check, Heart, Minus, PenTool, Plus, ShieldCheck, ShoppingBag, Sparkles, Star, Tag } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import GarmentShowcase3DModal from '@/Components/3d/GarmentShowcase3DModal';
import Product360Viewer from '@/Components/shop/Product360Viewer';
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

    const couponTicketClass = (coupon) => {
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
            <Head title={product.name} />

            <div className="max-w-7xl mx-auto px-6 py-12 md:py-16 space-y-16">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <Link
                        href="/shop"
                        className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] ltj-muted hover:text-[#C40A20] transition"
                    >
                        <ArrowLeft className="w-4 h-4" /> Back to Catalog
                    </Link>

                    <div className="flex items-center gap-2.5">
                        <GlassButton type="button" variant="ivory" size="sm" onClick={() => setShowcaseOpen(true)}>
                            <Box className="w-3.5 h-3.5 ltj-gold-ink" /> 3D Glass View
                        </GlassButton>
                        <button
                            type="button"
                            onClick={toggleWishlist}
                            className={`w-9 h-9 rounded-full border flex items-center justify-center transition cursor-pointer ${
                                isWishlisted
                                    ? 'bg-[#C40A20]/15 border-[#C40A20] text-[#C40A20]'
                                    : 'ltj-glass-panel ltj-muted hover:text-[#C40A20]'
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
                        <Product360Viewer
                            product={product}
                            heightClass="h-[380px] sm:h-[460px]"
                            badge={product.tier === 'prestige' ? 'PRESTIGE COUTURE' : 'FAST EDITION'}
                        />

                        {product.brand_locked_config && Object.keys(product.brand_locked_config).length > 0 && (
                            <GlassCard variant="well" className="p-5 grid sm:grid-cols-2 gap-3">
                                {Object.entries(product.brand_locked_config).map(([key, val]) => (
                                    <div key={key}>
                                        <div className="font-mono text-[10px] uppercase tracking-wider ltj-muted">
                                            {key.replaceAll('_', ' ')}
                                        </div>
                                        <div className="text-xs font-medium ltj-ink mt-0.5">{String(val)}</div>
                                    </div>
                                ))}
                            </GlassCard>
                        )}
                    </MotionReveal>

                    <MotionReveal delayMs={80} className="lg:col-span-6">
                        <GlassCard variant="elevated" className="p-7 md:p-9 space-y-6 bg-white">
                            <div>
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] ltj-gold-ink font-semibold">
                                        {product.collection?.name || 'La Toya FAST'} · {product.sku}
                                    </span>
                                    <span className="inline-flex items-center gap-1 font-mono text-xs text-[#C99838] font-semibold">
                                        <Star className="w-3.5 h-3.5 fill-current" />
                                        {Number(product.avg_rating || 5).toFixed(1)}
                                        <span className="ltj-muted font-normal">({product.reviews_count || 0} reviews)</span>
                                    </span>
                                </div>
                                <h1 className="font-serif text-3xl sm:text-4xl ltj-ink">{product.name}</h1>
                                <p className="mt-3 text-sm ltj-muted leading-relaxed">{product.description}</p>
                            </div>

                            {/* Price & Quantity Stepper */}
                            <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y ltj-divider">
                                <div>
                                    <div className="font-serif text-3xl font-bold ltj-ink">
                                        {symbol}
                                        {(unitPrice * rate).toLocaleString(undefined, {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2,
                                        })}
                                    </div>
                                    <div className="font-mono text-[11px] ltj-muted mt-0.5">
                                        {product.stock_qty} in stock · Free shipping over $60
                                    </div>
                                </div>

                                <div className="inline-flex items-center gap-2 rounded-full ltj-glass-well p-1.5">
                                    <button
                                        type="button"
                                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                        className="w-8 h-8 rounded-full bg-white hover:bg-[#383115]/8 flex items-center justify-center ltj-ink cursor-pointer shadow-xs"
                                        aria-label="Decrease quantity"
                                    >
                                        <Minus className="w-3.5 h-3.5" />
                                    </button>
                                    <span className="w-8 text-center font-mono text-sm font-semibold ltj-ink">
                                        {quantity}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                                        className="w-8 h-8 rounded-full bg-white hover:bg-[#383115]/8 flex items-center justify-center ltj-ink cursor-pointer shadow-xs"
                                        aria-label="Increase quantity"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>

                            {/* Variant Size & Color Selector */}
                            {variants.length > 0 && (
                                <div className="space-y-2.5">
                                    <div className="font-mono text-[10px] uppercase tracking-[0.2em] ltj-muted">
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
                                                    className={`px-3.5 py-2 rounded-sm text-xs font-mono flex items-center gap-2 border transition cursor-pointer ${
                                                        active
                                                            ? 'ltj-glass-prestige border-[#C99838] ltj-ink font-semibold shadow-sm'
                                                            : 'ltj-glass-well ltj-muted hover:ltj-ink'
                                                    }`}
                                                >
                                                    {variant.color?.hex_code && (
                                                        <span
                                                            className="w-3 h-3 rounded-full border border-black/25"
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
                            <div className="ltj-glass-well rounded-sm p-4 space-y-2.5">
                                <label className="font-mono text-[10px] uppercase tracking-[0.2em] ltj-gold-ink font-semibold flex items-center gap-1.5">
                                    <PenTool className="w-3.5 h-3.5" /> Personalization Plate (Optional Monogram)
                                </label>
                                <div className="flex items-center gap-3">
                                    <input
                                        type="text"
                                        maxLength={32}
                                        value={monogram}
                                        onChange={(e) => setMonogram(e.target.value)}
                                        placeholder="Enter your name or initials..."
                                        className="flex-1 rounded-sm ltj-input-glass px-3.5 py-2 text-xs font-mono"
                                    />
                                    {monogram.trim() && (
                                        <span className="px-3 py-1.5 rounded-lg ltj-btn-primary font-serif italic text-xs font-semibold">
                                            {monogram.trim()}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Pastel Ticket Coupons matching Mobile Video */}
                            {availableCoupons.length > 0 && (
                                <div className="space-y-2.5">
                                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] ltj-muted flex items-center gap-1.5">
                                        <Tag className="w-3.5 h-3.5 ltj-gold-ink" /> Coupons
                                    </span>
                                    <div className="flex gap-2.5 overflow-x-auto pb-1">
                                        {availableCoupons.map((coupon) => (
                                            <button
                                                key={coupon.id}
                                                type="button"
                                                onClick={() => applyCoupon(coupon.id)}
                                                className={`shrink-0 rounded-sm border-2 border-dashed px-3.5 py-2 text-left transition hover:scale-[1.02] cursor-pointer ${couponTicketClass(coupon)}`}
                                            >
                                                <div className="font-mono text-xs font-bold">
                                                    {coupon.badge_text || coupon.code}
                                                </div>
                                                <div className="text-[10px] opacity-80 max-w-[145px] truncate">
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
                                    variant={addedFeedback ? 'emerald' : 'ivory'}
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
                                            <ShoppingBag className="w-4 h-4 ltj-gold-ink" /> Add to Cart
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
                            <h2 className="font-serif text-2xl ltj-ink">Verified Reviews</h2>
                            <span className="font-mono text-xs ltj-gold-ink font-semibold">
                                ★ {Number(product.avg_rating || 5).toFixed(1)} · {product.reviews_count || 0} total
                            </span>
                        </div>

                        <div className="space-y-3">
                            {(product.reviews || []).map((rev) => (
                                <div key={rev.id} className="rounded-sm ltj-glass-well p-4 space-y-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <span className="font-serif text-sm ltj-ink font-medium">
                                                {rev.user?.name || 'LTJ Member'}
                                            </span>
                                            {rev.is_verified_purchase && (
                                                <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider ltj-badge-emerald px-2 py-0.5 rounded-full">
                                                    <ShieldCheck className="w-2.5 h-2.5" /> Verified Buyer
                                                </span>
                                            )}
                                        </div>
                                        <span className="font-mono text-xs text-[#C99838]">
                                            {'★'.repeat(rev.rating)}
                                        </span>
                                    </div>
                                    {rev.title && <div className="text-xs font-semibold ltj-ink">{rev.title}</div>}
                                    <p className="text-xs ltj-muted leading-relaxed">{rev.body}</p>
                                </div>
                            ))}
                            {(!product.reviews || product.reviews.length === 0) && (
                                <p className="text-sm ltj-muted">Be the first collector to review this silhouette.</p>
                            )}
                        </div>
                    </GlassCard>

                    <GlassCard variant="prestige" className="lg:col-span-5 p-7">
                        <h3 className="font-serif text-xl ltj-ink flex items-center gap-2 mb-4">
                            <Sparkles className="w-4 h-4 ltj-gold-ink" /> Write a Review
                        </h3>
                        <form onSubmit={submitReview} className="space-y-3.5">
                            <div>
                                <label className="block font-mono text-[10px] uppercase tracking-wider ltj-muted mb-1.5">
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
                                                    ? 'ltj-btn-primary font-semibold'
                                                    : 'ltj-glass-well ltj-muted'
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
                                className="w-full rounded-sm ltj-input-glass px-3.5 py-2 text-xs"
                            />
                            <textarea
                                rows={3}
                                value={reviewForm.data.body}
                                onChange={(e) => reviewForm.setData('body', e.target.value)}
                                placeholder="Share fit notes, fabric texture, or customization feedback..."
                                className="w-full rounded-sm ltj-input-glass px-3.5 py-2 text-xs"
                                required
                            />
                            {reviewForm.errors.body && (
                                <p className="text-xs text-[#C40A20]">{reviewForm.errors.body}</p>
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
                        <h2 className="font-serif text-2xl ltj-ink mb-5">Pair With</h2>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                            {relatedProducts.map((rel) => (
                                <Link key={rel.id} href={`/products/${rel.slug}`} className="group block">
                                    <GlassCard interactive className="p-4 space-y-3">
                                        <ProductVisualStage product={rel} heightClass="h-36" />
                                        <div className="font-serif text-base ltj-ink truncate group-hover:text-[#C40A20]">
                                            {rel.name}
                                        </div>
                                        <div className="font-mono text-xs font-bold ltj-ink">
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
                    product,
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
