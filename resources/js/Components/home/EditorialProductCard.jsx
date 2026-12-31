import { Link, usePage } from '@inertiajs/react';
import { Heart, Star } from 'lucide-react';
import { formatCurrency } from '@/lib/formatCurrency';

/** Product tile: photo, name, price, and one clear action. */
export default function EditorialProductCard({
    product = null,
    href = undefined,
    image = undefined,
    alternateImage = undefined,
    topLeftBadge = undefined,
    topRightSlot = undefined,
    title = undefined,
    rating = undefined,
    description = null,
    priceLabel = undefined,
    subPriceLabel = undefined,
    showPrice = true,
    onToggleWishlist = undefined,
    isWishlisted = false,
    actionSlot = undefined,
    footerSlot = undefined,
    aspectClass = 'aspect-[4/5]',
    className = '',
}) {
    const { currency } = usePage().props;

    const gallery = Array.isArray(product?.gallery_urls) ? product.gallery_urls : [];
    const primaryImg = image ?? gallery[0] ?? product?.thumbnail_url ?? product?.image_url ?? null;
    // The last gallery photo is the close-up.
    const altImg = alternateImage ?? (gallery.length > 1 ? gallery[gallery.length - 1] : null);

    const targetHref = href ?? (product?.slug ? `/products/${product.slug}` : null);
    const displayTitle = title ?? product?.name ?? '';
    const rawRating = rating === undefined ? (product?.avg_rating ?? product?.reviews_avg_rating ?? null) : rating;
    const displayRating = rawRating ? Number(rawRating).toFixed(1) : null;
    const badgeText = topLeftBadge === undefined && product?.tier === 'prestige' ? 'Prestige' : topLeftBadge;
    const formattedPrice =
        priceLabel ?? (product ? formatCurrency(product.final_price ?? product.base_price ?? 0, currency) : null);
    const oldPrice =
        priceLabel === undefined && product && Number(product.base_price) > Number(product.final_price ?? product.base_price)
            ? formatCurrency(product.base_price, currency)
            : null;

    const Wrap = targetHref ? Link : 'div';
    const wrapProps = targetHref ? { href: targetHref } : {};

    return (
        <article className={`group flex flex-col h-full ${className}`}>
            <div className={`relative ${aspectClass} w-full overflow-hidden ltj-tile bg-white`}>
                <Wrap {...wrapProps} className="block w-full h-full" aria-hidden={targetHref ? true : undefined} tabIndex={targetHref ? -1 : undefined}>
                    {primaryImg ? (
                        <>
                            <img
                                src={primaryImg}
                                alt={displayTitle}
                                loading="lazy"
                                className="absolute inset-0 w-full h-full object-cover"
                            />
                            {altImg && (
                                <img
                                    src={altImg}
                                    alt=""
                                    loading="lazy"
                                    className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                                />
                            )}
                        </>
                    ) : (
                        <span className="absolute inset-0 flex items-center justify-center text-base text-muted">Photo coming soon</span>
                    )}
                </Wrap>

                {badgeText && (
                    <span className="absolute left-3 bottom-3 max-w-[80%] px-3 py-1 rounded-full bg-[#FFC629] text-ink text-sm font-medium pointer-events-none">
                        {badgeText}
                    </span>
                )}
                <div className="absolute right-2 bottom-2">
                    {topRightSlot !== undefined ? (
                        topRightSlot
                    ) : onToggleWishlist && product ? (
                        <button
                            type="button"
                            onClick={(e) => onToggleWishlist(e, product.id)}
                            className={`w-11 h-11 rounded-full bg-white flex items-center justify-center cursor-pointer ${
                                isWishlisted ? 'text-danger' : 'text-ink'
                            }`}
                            aria-pressed={isWishlisted}
                            aria-label={isWishlisted ? `Remove ${displayTitle} from wishlist` : `Save ${displayTitle} to wishlist`}
                        >
                            <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
                        </button>
                    ) : null}
                </div>
            </div>

            <div className="flex-1 pt-3.5 flex flex-col gap-1.5">
                <Wrap {...wrapProps} className="flex items-start justify-between gap-3">
                    <h3 className="text-base sm:text-lg font-semibold leading-snug group-hover:underline underline-offset-4">{displayTitle}</h3>
                    {displayRating && (
                        <span className="inline-flex items-center gap-1 text-sm tabular-nums shrink-0 pt-0.5 text-muted">
                            <Star className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                            {displayRating}
                        </span>
                    )}
                </Wrap>

                {description && <p className="text-sm text-muted line-clamp-2">{description}</p>}

                {((showPrice && formattedPrice) || actionSlot) && (
                    <div className="mt-auto pt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                        <div>
                            {showPrice && formattedPrice && (
                                <span className="text-lg font-bold tabular-nums">{formattedPrice}</span>
                            )}
                            {oldPrice && <s className="ml-2 text-sm text-muted tabular-nums">{oldPrice}</s>}
                            {subPriceLabel && <span className="block text-sm text-muted tabular-nums">{subPriceLabel}</span>}
                        </div>
                        {actionSlot}
                    </div>
                )}

                {footerSlot}
            </div>
        </article>
    );
}
