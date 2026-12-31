import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Check, Heart, Minus, Plus, ShieldCheck, ShoppingBag, Star } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import { useNoAutofill } from '@/lib/useNoAutofill';
import ProductViewsModal from '@/Components/shop/ProductViewsModal';
import EditorialProductCard from '@/Components/home/EditorialProductCard';
import CouponTicket from '@/Components/shop/CouponTicket';
import ProductViews from '@/Components/shop/ProductViews';
import { EditorialSectionHeader } from '@/Components/ui';
import { formatCurrency } from '@/lib/formatCurrency';

export default function ProductDetail({ product, availableCoupons = [], relatedProducts = [] }) {
    const noAutofill = useNoAutofill();
    const { auth, currency, wishlistProductIds = [] } = usePage().props;

    const variants = product?.variants || [];
    const [selectedVariantId, setSelectedVariantId] = useState(variants[0]?.id ?? null);
    const [quantity, setQuantity] = useState(1);
    const [monogram, setMonogram] = useState('');
    const [addedFeedback, setAddedFeedback] = useState(false);
    const [showcaseOpen, setShowcaseOpen] = useState(false);

    const gallery = product.gallery_urls?.length
        ? product.gallery_urls
        : [product.thumbnail_url || product.image_url].filter(Boolean);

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

    const lockedDetails = Object.entries(product.brand_locked_config || {}).map(([key, value]) => [
        capitalize(key.replaceAll('_', ' ')),
        String(value),
    ]);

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

    const summaryClass = 'flex items-center justify-between py-5 text-lg font-semibold cursor-pointer list-none [&::-webkit-details-marker]:hidden';
    const summaryIcon = 'w-5 h-5 transition-transform group-open:rotate-45';

    return (
        <AppLayout>
            <Head title={product.name} />

            <div className="ltj-page py-4">
                <nav aria-label="Breadcrumb" className="text-sm text-muted flex items-center gap-2 overflow-hidden whitespace-nowrap">
                    <Link href="/shop" className="py-1 hover:underline underline-offset-4">Shop</Link>
                    {product.category && (
                        <>
                            <span aria-hidden="true">/</span>
                            <Link href={`/shop?category=${encodeURIComponent(product.category.slug)}`} className="py-1 hover:underline underline-offset-4">
                                {product.category.name}
                            </Link>
                        </>
                    )}
                    <span aria-hidden="true">/</span>
                    <span className="truncate text-ink">{product.name}</span>
                </nav>

                <div className="mt-4 grid lg:grid-cols-[1.35fr_1fr] gap-x-14 gap-y-8 items-start">
                    {/* Photos and facts */}
                    <div className="max-lg:contents">
                        <div className="max-lg:order-1">
                            {gallery.length > 0 ? (
                                <ProductViews product={product} onOpen={() => setShowcaseOpen(true)} />
                            ) : (
                                <div className="aspect-square rounded-3xl bg-fog flex items-center justify-center text-lg text-muted">Photo coming soon</div>
                            )}
                        </div>

                        <div className="max-lg:order-3 lg:mt-12 divide-y divide-ink/12 border-y border-ink/12">
                            {lockedDetails.length + apparelDetails.length > 0 && (
                                <details open className="group">
                                    <summary className={summaryClass}>
                                        Details and care <Plus className={summaryIcon} aria-hidden="true" />
                                    </summary>
                                    <dl className="pb-7 grid sm:grid-cols-2 gap-x-10 gap-y-5">
                                        {[...lockedDetails, ...apparelDetails].map(([label, value]) => (
                                            <div key={label} className={label === 'Care' ? 'sm:col-span-2' : ''}>
                                                <dt className="text-sm text-muted">{label}</dt>
                                                <dd className="text-base mt-0.5 whitespace-pre-line">{value}</dd>
                                            </div>
                                        ))}
                                    </dl>
                                </details>
                            )}
                            {product.size_chart_url && (
                                <details id="size-guide" className="group scroll-mt-24">
                                    <summary className={summaryClass}>
                                        Size guide <Plus className={summaryIcon} aria-hidden="true" />
                                    </summary>
                                    <img src={product.size_chart_url} alt={`Size chart for ${product.name}`} loading="lazy" className="mb-7 w-full rounded-2xl" />
                                </details>
                            )}
                            <details className="group">
                                <summary className={summaryClass}>
                                    Delivery and giving <Plus className={summaryIcon} aria-hidden="true" />
                                </summary>
                                <p className="pb-7 text-base text-muted max-w-[60ch]">
                                    Delivery is free over {fmt(60)}. Every qualifying order also pays for one essential garment, and you can{' '}
                                    <Link href="/humanity-wall" className="text-cobalt underline underline-offset-4">see each one in the ledger</Link>.
                                </p>
                            </details>
                        </div>
                    </div>

                    {/* Buying */}
                    <div className="max-lg:order-2">
                    <div className="lg:sticky lg:top-24 space-y-6">
                        <div>
                            <div className="flex items-start justify-between gap-4">
                                <h1 className="font-serif text-3xl sm:text-4xl">{product.name}</h1>
                                <button
                                    type="button"
                                    onClick={() => toggleWishlist(product.id)}
                                    aria-pressed={isWishlisted}
                                    aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                                    className={`ltj-btn-glass w-12 h-12 shrink-0 flex items-center justify-center cursor-pointer ${isWishlisted ? 'text-danger' : ''}`}
                                >
                                    <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
                                </button>
                            </div>
                            {product.reviews_count > 0 && (
                                <a href="#reviews" className="mt-2 inline-flex items-center gap-1.5 text-base text-muted hover:underline underline-offset-4">
                                    <Star className="w-4 h-4 fill-current text-ink" aria-hidden="true" />
                                    {Number(product.avg_rating).toFixed(1)}, {product.reviews_count}{' '}
                                    {product.reviews_count === 1 ? 'review' : 'reviews'}
                                </a>
                            )}
                            <div className="mt-4 text-3xl font-semibold tabular-nums">{fmt(unitPrice)}</div>
                            <p className={`mt-1 text-base ${product.stock_qty > 0 && product.stock_qty <= 20 ? 'text-danger' : 'text-muted'}`}>
                                {product.stock_qty <= 0 ? 'Sold out' : product.stock_qty <= 20 ? `Only ${product.stock_qty} left` : 'In stock'}
                            </p>
                            <p className="mt-4 text-base leading-relaxed text-muted max-w-[56ch]">{product.description}</p>
                        </div>

                        {/* Variant selector */}
                        {attributeGroups.map((group) => (
                            <div key={group.id} className="space-y-3" role="group" aria-label={group.name}>
                                <div className="text-base font-medium">{group.name}</div>
                                <div className="flex flex-wrap gap-2">
                                    {group.values.map((option) => {
                                        const active = selectedValueIds.includes(option.value_id);
                                        return (
                                            <button
                                                key={option.value_id}
                                                type="button"
                                                aria-pressed={active}
                                                onClick={() => setSelectedVariantId(variantFor(option.value_id).id)}
                                                className={`min-h-12 min-w-14 px-4 rounded-xl text-base inline-flex items-center justify-center gap-2 cursor-pointer border ${
                                                    active ? 'border-cobalt bg-sky font-semibold ring-1 ring-cobalt' : 'border-ink/40 hover:border-ink'
                                                }`}
                                            >
                                                {option.hex && (
                                                    <span
                                                        className="w-4 h-4 rounded-full ring-1 ring-current"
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

                        <details className="group">
                            <summary className="inline-flex items-center gap-2 text-base text-cobalt font-medium cursor-pointer list-none [&::-webkit-details-marker]:hidden hover:underline underline-offset-4">
                                <Plus className="w-4 h-4 transition-transform group-open:rotate-45" aria-hidden="true" /> Add a monogram
                            </summary>
                            <label>
                            <span className="sr-only">Monogram (optional)</span>
                            <input
                                type="text"
                                maxLength={32}
                                value={monogram}
                                onChange={(e) => setMonogram(e.target.value)}
                                autoComplete="off"
                                placeholder="Initials or name"
                                className="mt-3 w-full ltj-input-glass px-4 h-12 text-base"
                            />
                            </label>
                        </details>

                        <div className="flex items-center justify-between gap-4">
                            <span className="text-base font-medium">Quantity</span>
                            <div className="inline-flex items-center rounded-full border border-ink/40" role="group" aria-label="Quantity">
                                <button
                                    type="button"
                                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                    disabled={quantity === 1}
                                    className="w-12 h-12 rounded-full flex items-center justify-center cursor-pointer hover:bg-fog disabled:opacity-40"
                                    aria-label="Decrease quantity"
                                >
                                    <Minus className="w-4 h-4" />
                                </button>
                                <span className="w-9 text-center text-lg font-medium tabular-nums" aria-live="polite">{quantity}</span>
                                <button
                                    type="button"
                                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                                    className="w-12 h-12 rounded-full flex items-center justify-center cursor-pointer hover:bg-fog"
                                    aria-label="Increase quantity"
                                >
                                    <Plus className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-[1fr_auto] gap-2 max-lg:!m-0 max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:z-40 max-lg:bg-white max-lg:border-t max-lg:border-ink/10 max-lg:p-3 max-lg:pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                            <button
                                type="button"
                                onClick={() => submitToCart(false)}
                                disabled={product.stock_qty <= 0}
                                className={`inline-flex items-center justify-center gap-2 px-4 h-14 text-base font-semibold cursor-pointer disabled:opacity-50 ${
                                    addedFeedback ? 'ltj-btn-emerald' : 'ltj-btn-primary'
                                }`}
                            >
                                {addedFeedback ? <Check className="w-5 h-5" /> : <ShoppingBag className="w-5 h-5" />}
                                {addedFeedback ? 'Added to bag' : `Add to bag, ${fmt(unitPrice * quantity)}`}
                            </button>
                            <button
                                type="button"
                                onClick={() => submitToCart(true)}
                                disabled={product.stock_qty <= 0}
                                className="ltj-btn-glass px-5 h-14 text-base font-medium cursor-pointer disabled:opacity-50"
                            >
                                Buy now
                            </button>
                        </div>

                        {availableCoupons.length > 0 && (
                            <div>
                                <h2 className="font-sans text-base font-medium">Codes you can use</h2>
                                <div className="mt-2 grid sm:grid-cols-2 gap-2">
                                    {availableCoupons.slice(0, 4).map((coupon) => (
                                        <CouponTicket key={coupon.id} coupon={coupon} compact onClick={() => applyCoupon(coupon.id)} />
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                    </div>
                </div>
            </div>

                {/* Verified Reviews Section */}
                <section id="reviews" className="scroll-mt-20 ltj-page pt-14 sm:pt-20 grid lg:grid-cols-12 gap-12 items-start">
                    <div className="lg:col-span-7 space-y-6">
                        <h2 className="font-serif text-2xl sm:text-3xl">Reviews</h2>

                        <div className="divide-y divide-ink/12">
                            {(product.reviews || []).map((rev) => (
                                <div key={rev.id} className="py-5 first:pt-0 space-y-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2.5">
                                            <span className="text-sm font-medium ltj-ink">
                                                {rev.user?.name || 'LTJ Member'}
                                            </span>
                                            {rev.is_verified_purchase && (
                                                <span className="inline-flex items-center gap-1 text-xs">
                                                    <ShieldCheck className="w-3 h-3" /> Verified Buyer
                                                </span>
                                            )}
                                        </div>
                                        <span className="text-sm" aria-label={`${rev.rating} out of 5`}>
                                            {'★'.repeat(rev.rating)}
                                        </span>
                                    </div>
                                    {rev.title && <div className="font-serif text-base ltj-ink">{rev.title}</div>}
                                    <p className="text-base ltj-muted leading-relaxed">{rev.body}</p>
                                </div>
                            ))}
                            {(!product.reviews || product.reviews.length === 0) && (
                                <p className="text-sm ltj-muted py-4">No reviews yet. Be the first to write one.</p>
                            )}
                        </div>
                    </div>

                    <div className="lg:col-span-5 rounded-3xl bg-fog p-6 sm:p-8 space-y-4">
                        <h3 className="font-serif text-2xl ltj-ink">Write a Review</h3>
                        <form onSubmit={submitReview} className="space-y-4">
                            <div>
                                <label className="block text-base mb-2">
                                    Rating
                                </label>
                                <div className="flex gap-1.5">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => reviewForm.setData('rating', star)}
                                            className={`min-w-11 h-11 px-3 rounded-xl text-base border cursor-pointer transition ${
                                                reviewForm.data.rating >= star
                                                    ? 'bg-ink border-ink text-white'
                                                    : 'bg-white border-ink/18 ltj-muted'
                                            }`}
                                        >
                                            {star} ★
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <input
                                {...noAutofill}
                                type="text"
                                value={reviewForm.data.title}
                                onChange={(e) => reviewForm.setData('title', e.target.value)}
                                placeholder="Headline"
                                className="w-full ltj-input-glass px-4 py-3 text-base"
                            />
                            <textarea
                                rows={3}
                                value={reviewForm.data.body}
                                onChange={(e) => reviewForm.setData('body', e.target.value)}
                                placeholder="Fit notes, drape, or finishing details..."
                                className="w-full ltj-input-glass px-4 py-3 text-base"
                                required
                            />
                            {reviewForm.errors.body && (
                                <p className="text-xs text-danger">{reviewForm.errors.body}</p>
                            )}
                            <button
                                type="submit"
                                disabled={reviewForm.processing}
                                className="w-full px-6 h-13 rounded-full bg-cobalt text-white text-base font-medium hover:bg-cobalt-deep disabled:opacity-50 cursor-pointer"
                            >
                                {auth?.user ? 'Publish Review' : 'Sign In to Review'}
                            </button>
                        </form>
                    </div>
                </section>

                {/* Related Pieces using EditorialProductCard */}
                {relatedProducts.length > 0 && (
                    <section className="ltj-page mt-16 sm:mt-24">
                        <EditorialSectionHeader title="Wear it with" href="/shop" actionLabel="Shop all" className="mb-6" />
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 sm:gap-x-5 gap-y-9">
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

            <ProductViewsModal
                open={showcaseOpen}
                onClose={() => setShowcaseOpen(false)}
                item={{
                    title: product.name,
                    subtitle: `${product.sku} · ${product.collection?.name || 'La Toya Jackson'}`,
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
