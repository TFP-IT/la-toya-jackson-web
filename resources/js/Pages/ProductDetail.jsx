import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Box, Check, Heart, Minus, PenTool, Plus, ShieldCheck, ShoppingBag, Star } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import GarmentShowcase3DModal from '@/Components/3d/GarmentShowcase3DModal';
import EditorialProductCard from '@/Components/home/EditorialProductCard';
import CouponTicket from '@/Components/shop/CouponTicket';
import Product360Viewer from '@/Components/shop/Product360Viewer';
import { EditorialSectionHeader } from '@/Components/ui';
import { formatCurrency } from '@/lib/formatCurrency';

export default function ProductDetail({ product, availableCoupons = [], relatedProducts = [] }) {
    const { auth, currency, wishlistProductIds = [] } = usePage().props;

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
    const selectedValueIds = (selectedVariant?.options || []).map((option) => option.value_id);

    // One row of choices per attribute, built from the values this product actually has.
    const attributeGroups = [];
    variants.forEach((variant) => {
        variant.options.forEach((option) => {
            let group = attributeGroups.find((g) => g.id === option.attribute_id);
            if (!group) {
                group = { id: option.attribute_id, name: option.name, values: [] };
                attributeGroups.push(group);
            }
            if (!group.values.some((v) => v.value_id === option.value_id)) {
                group.values.push(option);
            }
        });
    });

    // Picking a value moves to the variant that has it and keeps the most of the other choices.
    const variantFor = (valueId) => {
        const overlap = (variant) => variant.options.filter((o) => selectedValueIds.includes(o.value_id)).length;

        return variants
            .filter((variant) => variant.options.some((o) => o.value_id === valueId))
            .sort((a, b) => overlap(b) - overlap(a))[0];
    };
    const basePrice = Number(product.final_price ?? product.base_price ?? 0);
    const unitPrice = Math.max(0, basePrice + Number(selectedVariant?.price_adjustment || 0));
    const isWishlisted = wishlistProductIds.includes(product.id);

    const fmt = (val) => formatCurrency(val, currency);

    const capitalize = (text) => (text ? text.charAt(0).toUpperCase() + text.slice(1) : null);
    const apparelDetails = [
        ['Gender', capitalize(product.gender)],
        ['Fit', capitalize(product.fit)],
        ['Fabric', product.fabric],
        ['Made In', product.country_of_origin],
        ['Model', product.model_info],
        ['Care', product.care_instructions],
    ].filter(([, value]) => value);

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

    const toggleWishlist = (productId = product.id) => {
        if (!auth?.user) {
            router.visit('/login');
            return;
        }
        router.post(`/wishlist/${productId}/toggle`, {}, { preserveScroll: true });
    };

    const handleRelatedWishlist = (e, productId) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(productId);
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

            <div className="max-w-7xl mx-auto px-6 py-10 md:py-14 space-y-20">
                {/* Quiet Top Breadcrumb & Actions */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#383115]/15 pb-4">
                    <Link
                        href="/shop"
                        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] ltj-muted hover:ltj-ink transition"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" /> Back to Catalog
                    </Link>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setShowcaseOpen(true)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm border border-[#383115]/20 bg-white/80 text-[11px] uppercase tracking-[0.14em] ltj-ink hover:border-[#383115] transition cursor-pointer"
                        >
                            <Box className="w-3.5 h-3.5 ltj-gold-ink" /> 360° / 3D View
                        </button>
                        <button
                            type="button"
                            onClick={() => toggleWishlist(product.id)}
                            className={`w-8 h-8 rounded-sm border flex items-center justify-center transition cursor-pointer ${
                                isWishlisted
                                    ? 'bg-[#C40A20] border-[#C40A20] text-white'
                                    : 'bg-white/80 border-[#383115]/20 ltj-muted hover:text-[#C40A20] hover:border-[#C40A20]'
                            }`}
                            aria-label="Toggle wishlist"
                        >
                            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                        </button>
                    </div>
                </div>

                {/* Main Split Editorial PDP Stage */}
                <div className="grid lg:grid-cols-12 gap-12 items-start">
                    {/* Left: Interactive 360° Studio Viewer */}
                    <div className="lg:col-span-6 space-y-6">
                        <Product360Viewer
                            product={product}
                            heightClass="h-[400px] sm:h-[520px]"
                            badge={product.tier === 'prestige' ? 'Prestige Couture' : 'Ready-to-Wear'}
                        />

                        {product.brand_locked_config && Object.keys(product.brand_locked_config).length > 0 && (
                            <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-4 pt-4 border-t border-[#383115]/15">
                                {Object.entries(product.brand_locked_config).map(([key, val]) => (
                                    <div key={key}>
                                        <dt className="text-[10px] uppercase tracking-[0.18em] ltj-muted">
                                            {key.replaceAll('_', ' ')}
                                        </dt>
                                        <dd className="text-sm ltj-ink mt-0.5">{String(val)}</dd>
                                    </div>
                                ))}
                            </dl>
                        )}
                    </div>

                    {/* Right: Unboxed Editorial Specification & Purchase Column */}
                    <div className="lg:col-span-6 space-y-7">
                        <div>
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 text-[11px] uppercase tracking-[0.18em]">
                                <span className="ltj-gold-ink font-medium">
                                    {product.collection?.name || 'La Toya FAST'} · {product.sku}
                                </span>
                                <span className="inline-flex items-center gap-1 ltj-ink font-medium normal-case tracking-normal text-xs">
                                    <Star className="w-3.5 h-3.5 fill-[#C99838] text-[#C99838]" />
                                    {Number(product.avg_rating || 5).toFixed(1)}
                                    <span className="ltj-muted">({product.reviews_count || 0})</span>
                                </span>
                            </div>

                            <h1 className="font-serif text-4xl sm:text-5xl font-normal ltj-ink leading-[1.06]">
                                {product.name}
                            </h1>
                            <p className="mt-4 text-sm ltj-muted leading-relaxed max-w-xl">
                                {product.description}
                            </p>
                        </div>

                        {/* Price & Quantity Stepper */}
                        <div className="flex flex-wrap items-center justify-between gap-4 py-5 border-y border-[#383115]/15">
                            <div>
                                <div className="font-serif text-3xl ltj-ink tabular-nums">
                                    {fmt(unitPrice)}
                                </div>
                                <div className="text-xs ltj-muted mt-0.5">
                                    {product.stock_qty} available · Complimentary delivery over $60
                                </div>
                            </div>

                            <div className="inline-flex items-center rounded-sm border border-[#383115]/20 bg-white/80">
                                <button
                                    type="button"
                                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                    className="w-9 h-9 flex items-center justify-center ltj-ink hover:bg-[#383115]/6 transition cursor-pointer"
                                    aria-label="Decrease quantity"
                                >
                                    <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className="w-10 text-center font-mono text-xs font-semibold ltj-ink tabular-nums">
                                    {quantity}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                                    className="w-9 h-9 flex items-center justify-center ltj-ink hover:bg-[#383115]/6 transition cursor-pointer"
                                    aria-label="Increase quantity"
                                >
                                    <Plus className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        </div>

                        {/* Variant selector */}
                        {attributeGroups.map((group) => (
                            <div key={group.id} className="space-y-3" role="group" aria-label={group.name}>
                                <div className="text-[11px] uppercase tracking-[0.18em] ltj-muted">{group.name}</div>
                                <div className="flex flex-wrap gap-2">
                                    {group.values.map((option) => {
                                        const active = selectedValueIds.includes(option.value_id);
                                        return (
                                            <button
                                                key={option.value_id}
                                                type="button"
                                                aria-pressed={active}
                                                onClick={() => setSelectedVariantId(variantFor(option.value_id).id)}
                                                className={`px-3.5 py-2 rounded-sm text-xs flex items-center gap-2 border transition cursor-pointer ${
                                                    active
                                                        ? 'bg-[#383115] border-[#383115] text-[#FAF5E4]'
                                                        : 'bg-white/75 border-[#383115]/18 ltj-ink hover:border-[#383115]'
                                                }`}
                                            >
                                                {option.hex && (
                                                    <span
                                                        className={`w-2.5 h-2.5 rounded-full border ${
                                                            active ? 'border-white/50' : 'border-black/25'
                                                        }`}
                                                        style={{ backgroundColor: option.hex }}
                                                    />
                                                )}
                                                <span>{option.value}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}

                        {(apparelDetails.length > 0 || product.size_chart_url) && (
                            <div className="space-y-3 pt-5 border-t border-[#383115]/15">
                                <div className="text-[11px] uppercase tracking-[0.18em] ltj-muted">
                                    Details &amp; Care
                                </div>
                                <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-4">
                                    {apparelDetails.map(([label, value]) => (
                                        <div key={label} className={label === 'Care' ? 'sm:col-span-2' : ''}>
                                            <dt className="text-[10px] uppercase tracking-[0.18em] ltj-muted">{label}</dt>
                                            <dd className="text-sm ltj-ink mt-0.5 whitespace-pre-line">{value}</dd>
                                        </div>
                                    ))}
                                </dl>
                                {product.size_chart_url && (
                                    <details>
                                        <summary className="text-xs uppercase tracking-[0.14em] ltj-ink underline underline-offset-4 cursor-pointer">
                                            Size Guide
                                        </summary>
                                        <img
                                            src={product.size_chart_url}
                                            alt={`Size chart for ${product.name}`}
                                            loading="lazy"
                                            className="mt-3 w-full rounded-sm border border-[#383115]/15 bg-white"
                                        />
                                    </details>
                                )}
                            </div>
                        )}

                        {/* Monogram Personalization Plate */}
                        <div className="space-y-2.5 pt-2">
                            <label className="text-[11px] uppercase tracking-[0.18em] ltj-gold-ink font-medium flex items-center gap-1.5">
                                <PenTool className="w-3.5 h-3.5" /> Optional Monogram
                            </label>
                            <div className="flex items-center gap-3">
                                <input
                                    type="text"
                                    maxLength={32}
                                    value={monogram}
                                    onChange={(e) => setMonogram(e.target.value)}
                                    placeholder="Initials or name..."
                                    className="flex-1 rounded-sm ltj-input-glass px-3.5 py-2.5 text-xs font-mono"
                                />
                                {monogram.trim() && (
                                    <span className="px-3 py-2 rounded-sm bg-[#383115] text-[#F6E3A6] font-serif italic text-xs">
                                        {monogram.trim()}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Purchase Actions */}
                        <div className="grid sm:grid-cols-2 gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => submitToCart(false)}
                                className={`w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-sm text-xs uppercase tracking-[0.18em] font-medium transition cursor-pointer ${
                                    addedFeedback
                                        ? 'bg-emerald-800 text-white'
                                        : 'bg-[#383115] text-[#FAF5E4] hover:bg-[#4F451D]'
                                }`}
                            >
                                {addedFeedback ? (
                                    <>
                                        <Check className="w-4 h-4" /> Added to Bag
                                    </>
                                ) : (
                                    <>
                                        <ShoppingBag className="w-4 h-4" /> Add to Bag
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={() => submitToCart(true)}
                                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-sm border border-[#383115] bg-transparent ltj-ink text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#383115]/6 transition cursor-pointer"
                            >
                                Buy Now <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                        </div>

                        {/* Perforated Voucher Tickets (2-Column Grid — No Clipping) */}
                        {availableCoupons.length > 0 && (
                            <div className="space-y-3 pt-5 border-t border-[#383115]/15">
                                <div className="text-[11px] uppercase tracking-[0.18em] ltj-muted">
                                    Eligible Codes
                                </div>
                                <div className="grid sm:grid-cols-2 gap-2.5">
                                    {availableCoupons.slice(0, 4).map((coupon) => (
                                        <CouponTicket
                                            key={coupon.id}
                                            coupon={coupon}
                                            compact
                                            onClick={() => applyCoupon(coupon.id)}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Verified Reviews Section */}
                <section className="grid lg:grid-cols-12 gap-12 items-start border-t border-[#383115]/15 pt-14">
                    <div className="lg:col-span-7 space-y-6">
                        <div className="flex items-baseline justify-between border-b border-[#383115]/15 pb-3">
                            <h2 className="font-serif text-3xl ltj-ink">Reviews</h2>
                            <span className="text-xs ltj-muted tabular-nums">
                                ★ {Number(product.avg_rating || 5).toFixed(1)} · {product.reviews_count || 0} total
                            </span>
                        </div>

                        <div className="divide-y divide-[#383115]/12">
                            {(product.reviews || []).map((rev) => (
                                <div key={rev.id} className="py-5 first:pt-0 space-y-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2.5">
                                            <span className="text-sm font-medium ltj-ink">
                                                {rev.user?.name || 'LTJ Member'}
                                            </span>
                                            {rev.is_verified_purchase && (
                                                <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.14em] text-emerald-800">
                                                    <ShieldCheck className="w-3 h-3" /> Verified Buyer
                                                </span>
                                            )}
                                        </div>
                                        <span className="text-xs text-[#C99838]">
                                            {'★'.repeat(rev.rating)}
                                        </span>
                                    </div>
                                    {rev.title && <div className="font-serif text-base ltj-ink">{rev.title}</div>}
                                    <p className="text-sm ltj-muted leading-relaxed">{rev.body}</p>
                                </div>
                            ))}
                            {(!product.reviews || product.reviews.length === 0) && (
                                <p className="text-sm ltj-muted py-4">Be the first member to review this silhouette.</p>
                            )}
                        </div>
                    </div>

                    <div className="lg:col-span-5 rounded-sm border border-[#383115]/15 bg-white/85 p-7 space-y-4">
                        <h3 className="font-serif text-2xl ltj-ink">Write a Review</h3>
                        <form onSubmit={submitReview} className="space-y-4">
                            <div>
                                <label className="block text-[10px] uppercase tracking-[0.18em] ltj-muted mb-2">
                                    Rating
                                </label>
                                <div className="flex gap-1.5">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => reviewForm.setData('rating', star)}
                                            className={`px-3 py-1.5 rounded-sm font-mono text-xs border cursor-pointer transition ${
                                                reviewForm.data.rating >= star
                                                    ? 'bg-[#383115] border-[#383115] text-[#F6E3A6]'
                                                    : 'bg-white border-[#383115]/18 ltj-muted'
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
                                placeholder="Headline"
                                className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-xs"
                            />
                            <textarea
                                rows={3}
                                value={reviewForm.data.body}
                                onChange={(e) => reviewForm.setData('body', e.target.value)}
                                placeholder="Fit notes, drape, or finishing details..."
                                className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-xs"
                                required
                            />
                            {reviewForm.errors.body && (
                                <p className="text-xs text-[#C40A20]">{reviewForm.errors.body}</p>
                            )}
                            <button
                                type="submit"
                                disabled={reviewForm.processing}
                                className="w-full px-6 py-3 rounded-sm bg-[#383115] text-[#FAF5E4] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#4F451D] disabled:opacity-50 transition cursor-pointer"
                            >
                                {auth?.user ? 'Publish Review' : 'Sign In to Review'}
                            </button>
                        </form>
                    </div>
                </section>

                {/* Related Pieces using EditorialProductCard */}
                {relatedProducts.length > 0 && (
                    <section className="border-t border-[#383115]/15 pt-14">
                        <EditorialSectionHeader
                            title="Pair With"
                            href="/shop"
                            actionLabel="View catalog"
                            className="mb-8"
                        />
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-10">
                            {relatedProducts.map((rel) => (
                                <EditorialProductCard
                                    key={rel.id}
                                    product={rel}
                                    isWishlisted={wishlistProductIds.includes(rel.id)}
                                    onToggleWishlist={handleRelatedWishlist}
                                />
                            ))}
                        </div>
                    </section>
                )}
            </div>

            <GarmentShowcase3DModal
                open={showcaseOpen}
                onClose={() => setShowcaseOpen(false)}
                item={{
                    badge: '360° / 3D Inspect',
                    title: product.name,
                    subtitle: `${product.sku} · ${product.collection?.name || 'La Toya FAST'}`,
                    tier: product.tier,
                    product,
                    specs: [
                        ['Edition', product.tier === 'prestige' ? 'Prestige Couture' : 'Every 45 FAST'],
                        ['Valuation', `${fmt(product.base_price)} ${currency?.code || 'USD'}`],
                        ['Monogram', monogram.trim() || 'Optional'],
                        ['Availability', `${product.stock_qty} remaining`],
                    ],
                }}
            />
        </AppLayout>
    );
}
