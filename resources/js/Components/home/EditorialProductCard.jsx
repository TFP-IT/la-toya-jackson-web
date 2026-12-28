import { Link, usePage } from '@inertiajs/react';
import { Heart } from 'lucide-react';
import ProductVisualStage from '@/Components/ui/ProductVisualStage';

export default function EditorialProductCard({ product, onToggleWishlist, isWishlisted = false }) {
    const { currency } = usePage().props;
    const rate = currency?.rate || 1;
    const symbol = currency?.symbol || '$';

    const gallery = Array.isArray(product?.gallery_urls) ? product.gallery_urls : [];
    const primaryImg = gallery[0] || product?.thumbnail_url || product?.image_url || null;
    const alternateImg = gallery.length > 1 ? gallery[1] : null;
    const has360 = gallery.length > 1;
    const price = Number(product?.final_price || product?.base_price || 0) * rate;

    return (
        <Link href={`/products/${product.slug}`} className="group flex flex-col h-full">
            {/* Clean Unboxed 4:5 Boutique Image Frame */}
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm bg-[#EFE6DC]">
                {primaryImg ? (
                    <>
                        <img
                            src={primaryImg}
                            alt={product.name}
                            loading="lazy"
                            className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-500 ${
                                alternateImg ? 'group-hover:opacity-0' : 'group-hover:scale-[1.03]'
                            }`}
                        />
                        {alternateImg && (
                            <img
                                src={alternateImg}
                                alt={`${product.name} side view`}
                                loading="lazy"
                                className="absolute inset-0 w-full h-full object-cover object-center opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                            />
                        )}
                    </>
                ) : (
                    <ProductVisualStage product={product} heightClass="h-full" />
                )}

                {/* Minimal Wishlist Heart (Subtle, only solid when saved) */}
                <button
                    type="button"
                    onClick={(e) => onToggleWishlist?.(e, product.id)}
                    aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                    className={`absolute top-2.5 right-2.5 w-8 h-8 flex items-center justify-center rounded-full transition cursor-pointer ${
                        isWishlisted
                            ? 'text-[#C40A20] bg-white/90'
                            : 'text-[#2C2611]/70 bg-white/60 opacity-0 group-hover:opacity-100 hover:bg-white hover:text-[#C40A20]'
                    }`}
                >
                    <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
            </div>

            {/* Restrained Boutique Typography Below Image */}
            <div className="pt-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h3 className="text-sm font-medium ltj-ink group-hover:underline underline-offset-4 truncate">
                        {product.name}
                    </h3>
                    <div className="text-xs ltj-muted mt-0.5 flex items-center gap-1.5">
                        <span>{product.category?.name || 'Ready-to-Wear'}</span>
                        {has360 && (
                            <>
                                <span aria-hidden="true">·</span>
                                <span>360°</span>
                            </>
                        )}
                    </div>
                </div>

                <span className="text-sm ltj-ink font-medium tabular-nums shrink-0">
                    {symbol}
                    {price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
            </div>
        </Link>
    );
}
