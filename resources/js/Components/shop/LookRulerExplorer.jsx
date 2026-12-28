import { Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

const RULER_ZONES = [
    { key: 'all', label: 'All', ambient: 'blush' },
    { key: 'glasses', label: 'Glasses', ambient: 'rose' },
    { key: 'clothes', label: 'Clothes', ambient: 'lavender' },
    { key: 'bags', label: 'Bags', ambient: 'cream' },
    { key: 'pants', label: 'Pants', ambient: 'mint' },
    { key: 'shoes', label: 'Shoes', ambient: 'lilac' },
];

function matchesZone(prod, zone) {
    if (zone === 'all') {
        return true;
    }
    const hay = `${prod.name || ''} ${prod.description || ''} ${prod.category?.name || ''} ${prod.category?.slug || ''}`.toLowerCase();
    if (zone === 'glasses') {
        return hay.includes('glass') || hay.includes('sunglass') || hay.includes('eyewear') || hay.includes('aviator');
    }
    if (zone === 'clothes') {
        return (
            hay.includes('bomber') ||
            hay.includes('trench') ||
            hay.includes('hoodie') ||
            hay.includes('blazer') ||
            hay.includes('gown') ||
            hay.includes('suit') ||
            hay.includes('jacket') ||
            hay.includes('coat')
        );
    }
    if (zone === 'bags') {
        return hay.includes('bag') || hay.includes('tote') || hay.includes('clutch') || hay.includes('crossbody');
    }
    if (zone === 'pants') {
        return hay.includes('trouser') || hay.includes('pant') || hay.includes('denim') || hay.includes('short');
    }
    if (zone === 'shoes') {
        return hay.includes('boot') || hay.includes('shoe') || hay.includes('sneaker') || hay.includes('heel') || hay.includes('slingback');
    }
    return true;
}

export default function LookRulerExplorer({ products = [], activeCategory = 'all', onSelectZone, symbol = '$', rate = 1 }) {
    const initialZone = RULER_ZONES.some((z) => z.key === activeCategory) ? activeCategory : 'all';
    const [zone, setZone] = useState(initialZone);
    const [spotlightId, setSpotlightId] = useState(null);

    const activeConfig = RULER_ZONES.find((z) => z.key === zone) || RULER_ZONES[0];

    useEffect(() => {
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('ltj:ambient-tone', { detail: activeConfig.ambient }));
        }
        return () => {
            if (typeof window !== 'undefined') {
                window.dispatchEvent(new CustomEvent('ltj:ambient-tone', { detail: 'blush' }));
            }
        };
    }, [activeConfig.ambient]);

    const matchingProducts = useMemo(
        () => products.filter((prod) => matchesZone(prod, zone)),
        [products, zone]
    );

    const featuredProduct = useMemo(() => {
        if (spotlightId) {
            const found = matchingProducts.find((p) => p.id === spotlightId);
            if (found) {
                return found;
            }
        }
        return matchingProducts.find((p) => p.thumbnail_url || p.image_url) || matchingProducts[0] || products[0] || null;
    }, [matchingProducts, products, spotlightId]);

    const chooseZone = (nextKey) => {
        setZone(nextKey);
        setSpotlightId(null);
        onSelectZone?.(nextKey);
    };

    const featuredImg = featuredProduct?.thumbnail_url || featuredProduct?.image_url || null;

    return (
        <section className="mb-12 rounded-sm border border-[#383115]/15 bg-white/86 backdrop-blur-md overflow-hidden">
            <div className="grid lg:grid-cols-12">
                {/* Left Real Product Editorial Stage */}
                <div className="lg:col-span-6 relative bg-[#EFE6DC] min-h-[380px] sm:min-h-[460px] flex flex-col justify-between overflow-hidden border-b lg:border-b-0 lg:border-r border-[#383115]/12">
                    {featuredImg ? (
                        <img
                            src={featuredImg}
                            alt={featuredProduct?.name || 'Featured look'}
                            className="absolute inset-0 w-full h-full object-cover object-center transition-all duration-500"
                        />
                    ) : (
                        <div className="absolute inset-0 flex items-center justify-center font-serif text-xl text-[#383115]/50">
                            No preview available
                        </div>
                    )}

                    <div
                        className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#2A240E]/82 via-[#383115]/25 to-transparent"
                        aria-hidden="true"
                    />

                    {/* Top Minimal Zone Label */}
                    <div className="relative z-10 p-4 flex items-center justify-between gap-2">
                        <span className="px-2.5 py-1 rounded-sm bg-[#383115]/84 text-[#FAF5E4] text-[10px] uppercase tracking-[0.18em]">
                            {activeConfig.label} Look
                        </span>
                    </div>

                    {/* Bottom Real Featured Product Caption */}
                    {featuredProduct && (
                        <div className="relative z-10 p-5 flex items-end justify-between gap-4">
                            <div className="min-w-0">
                                <div className="text-[10px] uppercase tracking-[0.18em] text-[#F6E3A6]">
                                    {featuredProduct.category?.name || featuredProduct.collection?.name || 'Featured'}
                                </div>
                                <h3 className="font-serif text-2xl text-white truncate mt-0.5">
                                    {featuredProduct.name}
                                </h3>
                                <div className="text-sm text-white/90 tabular-nums mt-0.5">
                                    {symbol}
                                    {(Number(featuredProduct.final_price || featuredProduct.base_price || 0) * rate).toLocaleString(
                                        undefined,
                                        { minimumFractionDigits: 2, maximumFractionDigits: 2 }
                                    )}
                                </div>
                            </div>
                            <Link
                                href={`/products/${featuredProduct.slug}`}
                                className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-[#F6E3A6] text-[#2C2611] text-[11px] uppercase tracking-[0.14em] font-semibold hover:bg-white transition"
                            >
                                View <ArrowUpRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>
                    )}
                </div>

                {/* Right Clean Category Rail + Real Matched Products */}
                <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col gap-6">
                    <div>
                        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#383115]/15 pb-3">
                            <h3 className="font-serif text-2xl text-[#2C2611]">Shop by Piece</h3>
                            <span className="text-xs text-[#665E41] tabular-nums">
                                {matchingProducts.length} {matchingProducts.length === 1 ? 'item' : 'items'}
                            </span>
                        </div>

                        {/* Clean Architectural Zone Selector */}
                        <div className="mt-4 flex flex-wrap items-center gap-2">
                            {RULER_ZONES.map((item) => {
                                const active = zone === item.key;
                                return (
                                    <button
                                        key={item.key}
                                        type="button"
                                        onClick={() => chooseZone(item.key)}
                                        className={`px-3 py-1.5 rounded-sm text-[11px] uppercase tracking-[0.14em] border transition cursor-pointer ${
                                            active
                                                ? 'bg-[#383115] border-[#383115] text-[#FAF5E4] font-medium'
                                                : 'bg-white border-[#383115]/15 text-[#2C2611] hover:border-[#383115]/45'
                                        }`}
                                    >
                                        {item.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {matchingProducts.length > 0 ? (
                        <div className="divide-y divide-[#383115]/12 max-h-[300px] overflow-y-auto pr-1">
                            {matchingProducts.map((prod) => {
                                const thumb = prod.thumbnail_url || prod.image_url || null;
                                const isFocused = featuredProduct?.id === prod.id;
                                return (
                                    <div
                                        key={prod.id}
                                        onMouseEnter={() => setSpotlightId(prod.id)}
                                        className={`py-3 flex items-center gap-4 transition ${
                                            isFocused ? 'bg-[#383115]/[0.03] -mx-2 px-2 rounded-sm' : ''
                                        }`}
                                    >
                                        <Link
                                            href={`/products/${prod.slug}`}
                                            className="w-14 aspect-[4/5] shrink-0 overflow-hidden rounded-sm bg-[#EFE6DC]"
                                        >
                                            {thumb && (
                                                <img
                                                    src={thumb}
                                                    alt={prod.name}
                                                    loading="lazy"
                                                    className="w-full h-full object-cover"
                                                />
                                            )}
                                        </Link>
                                        <Link href={`/products/${prod.slug}`} className="min-w-0 flex-1 group">
                                            <div className="text-[11px] text-[#665E41] truncate">
                                                {prod.category?.name || prod.sku}
                                            </div>
                                            <div className="font-serif text-base text-[#2C2611] group-hover:underline underline-offset-4 truncate">
                                                {prod.name}
                                            </div>
                                            <div className="text-xs font-medium text-[#2C2611] tabular-nums mt-0.5">
                                                {symbol}
                                                {(Number(prod.final_price || prod.base_price || 0) * rate).toLocaleString(
                                                    undefined,
                                                    { minimumFractionDigits: 2, maximumFractionDigits: 2 }
                                                )}
                                            </div>
                                        </Link>
                                        <Link
                                            href={`/products/${prod.slug}`}
                                            aria-label={`View ${prod.name}`}
                                            className="p-2 text-[#383115]/70 hover:text-[#383115] transition"
                                        >
                                            <ArrowUpRight className="w-4 h-4" />
                                        </Link>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="py-10 text-center border border-dashed border-[#383115]/20 rounded-sm">
                            <p className="text-sm text-[#665E41]">
                                No {activeConfig.label.toLowerCase()} in this view yet.
                            </p>
                            <Link
                                href={`/shop?category=${activeConfig.key}`}
                                className="inline-flex items-center gap-1 mt-3 text-xs uppercase tracking-[0.14em] text-[#383115] font-semibold underline underline-offset-4"
                            >
                                Browse all {activeConfig.label} <ArrowUpRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}
