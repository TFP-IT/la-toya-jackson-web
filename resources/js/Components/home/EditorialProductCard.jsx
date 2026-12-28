import { Link, usePage } from '@inertiajs/react';
import { Heart, Star } from 'lucide-react';
import ProductVisualStage from '@/Components/ui/ProductVisualStage';

export default function EditorialProductCard({
    product = null,
    href = undefined,
    image = undefined,
    alternateImage = undefined,
    topLeftBadge = undefined,
    topRightSlot = undefined,
    title = undefined,
    rating = undefined,
    description = undefined,
    priceLabel = undefined,
    subPriceLabel = undefined,
    showPrice = true,
    onToggleWishlist = undefined,
    isWishlisted = false,
    actionSlot = undefined,
    footerSlot = undefined,
    aspectClass = 'aspect-[3/4]',
    className = '',
}) {
    const { currency } = usePage().props;
    const rate = currency?.rate || 1;
    const symbol = currency?.symbol || '$';

    const gallery = Array.isArray(product?.gallery_urls) ? product.gallery_urls : [];
    const primaryImg = image ?? gallery[0] ?? product?.thumbnail_url ?? product?.image_url ?? null;
    const altImg = alternateImage ?? (gallery.length > 1 ? gallery[1] : null);
    const has360 = gallery.length > 1;

    const targetHref = href ?? (product?.slug ? `/products/${product.slug}` : null);
    const displayTitle = title ?? product?.name ?? '';
    const displayDesc = description ?? product?.description ?? '';

    const rawRating = rating ?? product?.avg_rating ?? product?.reviews_avg_rating ?? null;
    const displayRating = rawRating !== null && rawRating !== undefined ? Number(rawRating).toFixed(1) : null;

    const defaultBadge =
        product?.tier === 'prestige'
            ? `Prestige${has360 ? ' · 360°' : ''}`
            : product?.category?.name
              ? `${product.category.name}${has360 ? ' · 360°' : ''}`
              : has360
                ? '360°'
                : 'Ready-to-Wear';

    const badgeText = topLeftBadge === undefined ? defaultBadge : topLeftBadge;

    const numericPrice = Number(product?.final_price ?? product?.base_price ?? 0) * rate;
    const formattedPrice =
        priceLabel ??
        (product
            ? `${symbol}${numericPrice.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
              })}`
            : null);

    const MediaWrap = targetHref ? Link : 'div';
    const mediaWrapProps = targetHref ? { href: targetHref, className: 'block w-full h-full' } : { className: 'block w-full h-full' };

    const CopyWrap = targetHref ? Link : 'div';
    const copyWrapProps = targetHref ? { href: targetHref, className: 'block space-y-1.5' } : { className: 'block space-y-1.5' };

    return (
        <article className={`group flex flex-col h-full ${className}`}>
            {/* Full-Bleed Campaign Poster Stage */}
            <div className={`relative ${aspectClass} w-full overflow-hidden rounded-sm bg-[#383115]`}>
                <MediaWrap {...mediaWrapProps}>
                    {primaryImg ? (
                        <>
                            <img
                                src={primaryImg}
                                alt={displayTitle}
                                loading="lazy"
                                className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-700 ${
                                    altImg ? 'group-hover:opacity-0' : 'group-hover:scale-[1.04]'
                                }`}
                            />
                            {altImg && (
                                <img
                                    src={altImg}
                                    alt={`${displayTitle} side view`}
                                    loading="lazy"
                                    className="absolute inset-0 w-full h-full object-cover object-center opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                                />
                            )}
                        </>
                    ) : product ? (
                        <ProductVisualStage product={product} heightClass="h-full" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center font-serif text-lg text-[#FAF5E4]/60">
                            {displayTitle}
                        </div>
                    )}
                </MediaWrap>

                {/* Bottom Readability Gradient Scrim */}
                <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-[#231F12]/90 via-[#231F12]/42 to-transparent"
                    aria-hidden="true"
                />

                {/* Top Minimal Overlay Row */}
                {(badgeText || topRightSlot || onToggleWishlist) && (
                    <div className="absolute top-3.5 inset-x-3.5 z-20 flex items-center justify-between gap-2">
                        {badgeText ? (
                            <span className="px-2.5 py-1 rounded-sm bg-[#231F12]/62 backdrop-blur-sm text-[10px] font-mono uppercase tracking-[0.16em] text-[#F6E3A6]">
                                {badgeText}
                            </span>
                        ) : (
                            <span />
                        )}

                        {topRightSlot !== undefined ? (
                            topRightSlot
                        ) : onToggleWishlist && product ? (
                            <button
                                type="button"
                                onClick={(e) => onToggleWishlist(e, product.id)}
                                className={`w-8 h-8 rounded-sm flex items-center justify-center transition cursor-pointer ${
                                    isWishlisted
                                        ? 'bg-[#C40A20] text-white'
                                        : 'bg-[#231F12]/55 backdrop-blur-sm text-white/90 hover:bg-[#231F12]/80 hover:text-rose-200'
                                }`}
                                aria-label={isWishlisted ? `Remove ${displayTitle} from wishlist` : `Save ${displayTitle} to wishlist`}
                            >
                                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                            </button>
                        ) : null}
                    </div>
                )}

                {/* Bottom Overlaid Copy, Rating Beside Title, Price & Action */}
                <div className="absolute inset-x-0 bottom-0 z-20 p-5 flex flex-col gap-3">
                    <CopyWrap {...copyWrapProps}>
                        <div className="flex items-start justify-between gap-3">
                            <h3 className="font-serif text-xl sm:text-2xl text-white leading-tight group-hover:text-[#F6E3A6] transition-colors line-clamp-2 min-w-0">
                                {displayTitle}
                            </h3>
                            {displayRating && (
                                <span className="inline-flex items-center gap-1 text-xs text-[#F6E3A6] font-mono shrink-0 pt-1">
                                    <Star className="w-3.5 h-3.5 fill-current" />
                                    {displayRating}
                                </span>
                            )}
                        </div>

                        {displayDesc && (
                            <p className="text-xs text-white/82 line-clamp-2 leading-relaxed">
                                {displayDesc}
                            </p>
                        )}
                    </CopyWrap>

                    {(showPrice && formattedPrice) || actionSlot ? (
                        <div className="pt-3 border-t border-white/20 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                                {showPrice && formattedPrice && (
                                    <span className="text-base font-medium text-white tabular-nums">
                                        {formattedPrice}
                                    </span>
                                )}
                                {subPriceLabel && (
                                    <span className="block text-[10px] text-white/75 tabular-nums">
                                        {subPriceLabel}
                                    </span>
                                )}
                            </div>

                            {actionSlot && <div className="shrink-0">{actionSlot}</div>}
                        </div>
                    ) : null}
                </div>
            </div>

            {/* Optional Quiet Secondary Actions Below Poster */}
            {footerSlot && <div className="pt-2.5">{footerSlot}</div>}
        </article>
    );
}
