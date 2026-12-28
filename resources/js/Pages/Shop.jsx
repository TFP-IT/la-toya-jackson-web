import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import GarmentShowcase3DModal from '@/Components/3d/GarmentShowcase3DModal';
import LookRulerExplorer from '@/Components/shop/LookRulerExplorer';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import GlassModal from '@/Components/ui/GlassModal';
import MotionReveal from '@/Components/ui/MotionReveal';
import ProductVisualStage from '@/Components/ui/ProductVisualStage';
import { Box, Check, CheckCircle2, Heart, LayoutGrid, Palette, RefreshCw, Repeat, Ruler, Search, ShieldCheck, ShoppingBag, Star, Tag } from 'lucide-react';

const CONDITION_MULTIPLIERS = {
    mint: 1.0,
    excellent: 0.85,
    good: 0.7,
    needs_repair: 0.4,
};

export default function Shop({
    products = [],
    activeTier = 'all',
    searchQuery = '',
    activeCategory = 'all',
    onlyBargain = false,
    userBargains = {},
    exchangeableProducts = [],
}) {
    const { auth, currency, errors, wishlistProductIds = [] } = usePage().props;
    const rate = currency?.rate || 1;
    const symbol = currency?.symbol || '$';

    const [justAddedId, setJustAddedId] = useState(null);
    const [searchInput, setSearchInput] = useState(searchQuery || '');
    const [showLookRuler, setShowLookRuler] = useState(
        ['glasses', 'clothes', 'bags', 'pants', 'shoes'].includes(activeCategory)
    );
    const [bargainProduct, setBargainProduct] = useState(null);
    const [loadingOptions, setLoadingOptions] = useState(false);
    const [modalData, setModalData] = useState(null);
    const [selectedPrice, setSelectedPrice] = useState(null);
    const [customPrice, setCustomPrice] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [modalError, setModalError] = useState('');
    const [showcaseItem, setShowcaseItem] = useState(null);

    const [exchangeProduct, setExchangeProduct] = useState(null);
    const [exchangeForm, setExchangeForm] = useState({
        listing_type: 'trade_in',
        target_product_id: '',
        asking_price: '',
        condition_grade: 'mint',
        exchange_reason: '',
        description: '',
    });

    const filters = [
        { key: 'all', label: 'All Pieces', href: '/shop' },
        { key: 'fast', label: 'FAST (Every 45)', href: '/shop?tier=fast' },
        { key: 'prestige', label: 'PRESTIGE Legacy', href: '/shop?tier=prestige' },
    ];

    const categoryPills = [
        { key: 'all', label: 'All Looks' },
        { key: 'glasses', label: 'Glasses' },
        { key: 'clothes', label: 'Clothes' },
        { key: 'bags', label: 'Bags' },
        { key: 'pants', label: 'Pants' },
        { key: 'shoes', label: 'Shoes' },
    ];

    const submitSearch = (e) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (searchInput.trim()) params.set('q', searchInput.trim());
        if (activeTier && activeTier !== 'all') params.set('tier', activeTier);
        if (activeCategory && activeCategory !== 'all') params.set('category', activeCategory);
        const qs = params.toString();
        router.visit(qs ? `/shop?${qs}` : '/shop', { preserveScroll: true });
    };

    const toggleWishlist = (productId) => {
        if (!auth?.user) {
            router.visit('/login');
            return;
        }
        router.post(`/wishlist/${productId}/toggle`, {}, { preserveScroll: true });
    };

    const addToCart = (productId) => {
        router.post(
            '/cart',
            { product_id: productId, quantity: 1 },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setJustAddedId(productId);
                    setTimeout(() => {
                        setJustAddedId((current) => (current === productId ? null : current));
                    }, 1200);
                },
            }
        );
    };

    const loadBargainModal = async (product) => {
        if (!auth?.user) {
            router.visit('/login');
            return;
        }

        setBargainProduct(product);
        setModalData(null);
        setSelectedPrice(null);
        setCustomPrice('');
        setModalError('');
        setLoadingOptions(true);

        try {
            const response = await fetch(`/products/${product.id}/bargain-options`, {
                headers: { Accept: 'application/json' },
                credentials: 'same-origin',
            });
            const json = await response.json();
            if (!response.ok) {
                setModalError(json.message || 'Unable to load price options.');
            } else {
                setModalData(json);
                if (json.options?.length > 0) {
                    setSelectedPrice(json.options[0].price);
                }
                if (json.floor_price) {
                    setCustomPrice(String(json.floor_price));
                }
            }
        } catch {
            setModalError('Network error loading price options.');
        } finally {
            setLoadingOptions(false);
        }
    };

    const openExchangeModal = (product) => {
        if (!auth?.user) {
            router.visit('/login');
            return;
        }

        setExchangeProduct(product);
        setExchangeForm({
            listing_type: 'trade_in',
            target_product_id: '',
            asking_price: Number(Number(product.base_price) * 0.75).toFixed(2),
            condition_grade: 'mint',
            exchange_reason: '',
            description: '',
        });
    };

    const submitExchange = (e) => {
        e.preventDefault();
        if (!exchangeProduct) return;

        router.post(
            '/exchange',
            {
                product_id: exchangeProduct.id,
                listing_type: exchangeForm.listing_type,
                target_product_id: exchangeForm.target_product_id || null,
                asking_price: exchangeForm.listing_type === 'resale' ? exchangeForm.asking_price : null,
                condition_grade: exchangeForm.condition_grade,
                exchange_reason: exchangeForm.exchange_reason || null,
                description: exchangeForm.description || null,
            },
            {
                preserveScroll: true,
                onSuccess: () => setExchangeProduct(null),
            }
        );
    };

    const submitInitialOffer = (e) => {
        e.preventDefault();
        if (!bargainProduct || selectedPrice === null) return;
        setSubmitting(true);
        setModalError('');

        router.post(
            `/products/${bargainProduct.id}/bargain`,
            { offered_price: Number(selectedPrice) },
            {
                preserveScroll: true,
                onSuccess: () => setBargainProduct(null),
                onError: (errs) => setModalError(errs.offered_price || 'Unable to submit offer.'),
                onFinish: () => setSubmitting(false),
            }
        );
    };

    const submitReoffer = (e) => {
        e.preventDefault();
        const activeOffer = modalData?.active_offer;
        if (!activeOffer) return;
        setSubmitting(true);
        setModalError('');

        router.patch(
            `/bargains/${activeOffer.id}/reoffer`,
            { offered_price: Number(customPrice) },
            {
                preserveScroll: true,
                onSuccess: () => setBargainProduct(null),
                onError: (errs) => setModalError(errs.offered_price || 'Unable to update offer price.'),
                onFinish: () => setSubmitting(false),
            }
        );
    };

    const acceptCounterOffer = (offerId) => {
        setSubmitting(true);
        router.post(
            `/bargains/${offerId}/accept-counter`,
            {},
            {
                preserveScroll: true,
                onSuccess: () => setBargainProduct(null),
                onFinish: () => setSubmitting(false),
            }
        );
    };

    const addBargainToBag = (offerId) => {
        setSubmitting(true);
        router.post(
            `/bargains/${offerId}/add-to-cart`,
            {},
            {
                onFinish: () => setSubmitting(false),
            }
        );
    };

    const renderBargainTrigger = (product) => {
        const offer = userBargains[product.id];

        if (!product.min_bargain_price) {
            return null;
        }

        if (!offer) {
            return (
                <button
                    type="button"
                    onClick={() => loadBargainModal(product)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium ltj-badge-emerald hover:brightness-95 px-2.5 py-1.5 rounded-sm transition cursor-pointer"
                >
                    <Tag className="w-3 h-3" />
                    Make Offer
                </button>
            );
        }

        const badgeMap = {
            pending: {
                cls: 'ltj-badge-amber hover:brightness-95',
                label: `Pending ($${Number(offer.offered_price).toFixed(2)})`,
            },
            countered: {
                cls: 'ltj-badge-sky hover:brightness-95',
                label: `Countered ($${Number(offer.counter_price).toFixed(2)})`,
            },
            rejected: {
                cls: 'ltj-badge-rose hover:brightness-95',
                label: 'Counter Again',
            },
            accepted: {
                cls: 'ltj-badge-emerald hover:brightness-95',
                label: `Accepted ($${Number(offer.effective_price).toFixed(2)})`,
            },
        };

        const meta = badgeMap[offer.status] || badgeMap.pending;

        return (
            <button
                type="button"
                onClick={() => loadBargainModal(product)}
                className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1.5 rounded-sm transition cursor-pointer ${meta.cls}`}
            >
                <Tag className="w-3 h-3" />
                {meta.label}
            </button>
        );
    };

    const activeOffer = modalData?.active_offer;
    const minAllowed = modalData?.floor_price ?? 1;
    const maxAllowed = modalData ? Number((Number(modalData.base_price) - 0.01).toFixed(2)) : undefined;

    const computedTradeInCredit = exchangeProduct
        ? (
              Number(exchangeProduct.base_price) *
              (Number(exchangeProduct.exchange_credit_pct ?? 70) / 100) *
              (CONDITION_MULTIPLIERS[exchangeForm.condition_grade] ?? 0.7)
          ).toFixed(2)
        : '0.00';

    const swapTargets = exchangeProduct
        ? exchangeableProducts.filter((item) => item.id !== exchangeProduct.id)
        : [];

    return (
        <AppLayout>
            <Head title="Catalog" />

            <div className="max-w-7xl mx-auto px-6 py-12 md:py-16">
                {/* Editorial Header + Aligned Tier Tabs */}
                <div className="border-b border-[#383115]/15 pb-6 mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                    <div>
                        <span className="text-[11px] uppercase tracking-[0.2em] ltj-gold-ink font-medium">
                            Ready-to-Wear & Couture
                        </span>
                        <h1 className="mt-1.5 font-serif text-4xl md:text-5xl font-normal ltj-ink">Seasonal Catalog</h1>
                        <p className="mt-2 text-sm ltj-muted max-w-xl">
                            Shop limited-run FAST silhouettes and numbered Prestige garments, negotiate eligible pieces, or initiate circular trade-ins.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-5 shrink-0">
                        <nav className="flex items-center gap-5" aria-label="Catalog collections">
                            {filters.map((filter) => {
                                const active = activeTier === filter.key && !onlyBargain;
                                return (
                                    <Link
                                        key={filter.key}
                                        href={filter.href}
                                        className={`pb-1.5 text-xs uppercase tracking-[0.15em] border-b transition whitespace-nowrap ${
                                            active
                                                ? 'border-[#383115] ltj-ink font-semibold'
                                                : 'border-transparent ltj-muted hover:ltj-ink'
                                        }`}
                                    >
                                        {filter.label}
                                    </Link>
                                );
                            })}
                        </nav>

                        <button
                            type="button"
                            onClick={() => setShowLookRuler((s) => !s)}
                            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-sm text-[11px] uppercase tracking-[0.14em] border transition cursor-pointer whitespace-nowrap ${
                                showLookRuler
                                    ? 'bg-[#383115] border-[#383115] text-[#FAF5E4]'
                                    : 'bg-white/75 border-[#383115]/20 ltj-ink hover:border-[#383115]'
                            }`}
                        >
                            {showLookRuler ? <LayoutGrid className="w-3.5 h-3.5" /> : <Ruler className="w-3.5 h-3.5" />}
                            {showLookRuler ? 'Hide Look Ruler' : 'Look Ruler'}
                        </button>
                    </div>
                </div>

                {/* Search + Clean Category Filter Strip */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10">
                    <form onSubmit={submitSearch} className="flex items-center gap-2 w-full lg:max-w-sm">
                        <div className="relative flex-1">
                            <Search className="w-4 h-4 ltj-muted absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                type="search"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                placeholder="Search silhouettes, SKUs, bags..."
                                className="w-full rounded-sm ltj-input-glass pl-9 pr-3 py-2 text-xs"
                            />
                        </div>
                        <button
                            type="submit"
                            className="px-4 py-2 rounded-sm bg-[#383115] text-[#FAF5E4] text-[11px] uppercase tracking-[0.16em] font-medium hover:bg-[#4F451D] transition cursor-pointer"
                        >
                            Filter
                        </button>
                    </form>

                    <div className="flex flex-wrap items-center gap-2">
                        {categoryPills.map((pill) => {
                            const active = activeCategory === pill.key;
                            const href = pill.key === 'all' ? '/shop' : `/shop?category=${pill.key}`;
                            return (
                                <Link
                                    key={pill.key}
                                    href={href}
                                    className={`px-3 py-1.5 rounded-sm text-[11px] uppercase tracking-[0.14em] border transition whitespace-nowrap ${
                                        active
                                            ? 'bg-[#383115] border-[#383115] text-[#FAF5E4] font-medium'
                                            : 'bg-white/70 border-[#383115]/15 ltj-ink hover:border-[#383115]/45'
                                    }`}
                                >
                                    {pill.label}
                                </Link>
                            );
                        })}
                    </div>
                </div>

                {showLookRuler && (
                    <LookRulerExplorer
                        products={products}
                        activeCategory={activeCategory}
                        symbol={symbol}
                        rate={rate}
                    />
                )}

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12">
                    {products.map((product) => {
                        const isAdded = justAddedId === product.id;
                        const isWishlisted = wishlistProductIds.includes(product.id);
                        const gallery = Array.isArray(product?.gallery_urls) ? product.gallery_urls : [];
                        const primaryImg = gallery[0] || product?.thumbnail_url || product?.image_url || null;
                        const alternateImg = gallery.length > 1 ? gallery[1] : null;
                        const price = Number(product.base_price) * rate;

                        return (
                            <article key={product.id} className="group flex flex-col h-full">
                                {/* Unboxed 4:5 Editorial Studio Stage */}
                                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm bg-[#EFE6DC]">
                                    <Link href={`/products/${product.slug}`} className="block w-full h-full">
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
                                    </Link>

                                    <button
                                        type="button"
                                        onClick={() => toggleWishlist(product.id)}
                                        className={`absolute top-3 right-3 z-20 w-8 h-8 rounded-sm flex items-center justify-center transition cursor-pointer ${
                                            isWishlisted
                                                ? 'bg-[#C40A20] text-white'
                                                : 'bg-white/75 text-[#2C2611]/75 opacity-0 group-hover:opacity-100 hover:bg-white hover:text-[#C40A20]'
                                        }`}
                                        aria-label={`Wishlist ${product.name}`}
                                    >
                                        <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                                    </button>
                                </div>

                                {/* Clean Unboxed Editorial Details */}
                                <div className="pt-4 flex-1 flex flex-col justify-between gap-3">
                                    <div>
                                        <div className="flex items-center justify-between gap-2 text-[10px] uppercase tracking-[0.16em]">
                                            <span className="ltj-gold-ink font-medium truncate">
                                                {product.tier === 'prestige' ? 'Prestige' : product.category?.name || 'Ready-to-Wear'}
                                                {gallery.length > 1 ? ' · 360°' : ''}
                                            </span>
                                            <span className="inline-flex items-center gap-1 text-[#665E41] normal-case tracking-normal text-xs shrink-0">
                                                <Star className="w-3 h-3 fill-[#C99838] text-[#C99838]" />
                                                {Number(product.avg_rating || 5).toFixed(1)}
                                            </span>
                                        </div>

                                        <Link href={`/products/${product.slug}`} className="block mt-1">
                                            <h2 className="font-serif text-xl ltj-ink group-hover:underline underline-offset-4 leading-snug truncate">
                                                {product.name}
                                            </h2>
                                        </Link>

                                        <p className="mt-1 text-xs ltj-muted line-clamp-2 leading-relaxed">
                                            {product.description}
                                        </p>
                                    </div>

                                    <div className="space-y-3 pt-2">
                                        {/* Price + Primary Add CTA */}
                                        <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#383115]/14">
                                            <span className="text-base font-medium ltj-ink tabular-nums">
                                                {symbol}
                                                {price.toLocaleString(undefined, {
                                                    minimumFractionDigits: 2,
                                                    maximumFractionDigits: 2,
                                                })}
                                            </span>

                                            <button
                                                type="button"
                                                onClick={() => addToCart(product.id)}
                                                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-sm text-[11px] uppercase tracking-[0.14em] font-medium transition cursor-pointer whitespace-nowrap ${
                                                    isAdded
                                                        ? 'bg-emerald-800 text-white'
                                                        : 'bg-[#383115] text-[#FAF5E4] hover:bg-[#4F451D]'
                                                }`}
                                            >
                                                {isAdded ? (
                                                    <>
                                                        <Check className="w-3.5 h-3.5" /> Added
                                                    </>
                                                ) : (
                                                    <>
                                                        <ShoppingBag className="w-3.5 h-3.5" /> Add
                                                    </>
                                                )}
                                            </button>
                                        </div>

                                        {/* Quiet Secondary Actions Row */}
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px]">
                                            {renderBargainTrigger(product)}
                                            {product.is_exchangeable && (
                                                <button
                                                    type="button"
                                                    onClick={() => openExchangeModal(product)}
                                                    className="inline-flex items-center gap-1 ltj-muted hover:ltj-ink underline underline-offset-4 transition cursor-pointer"
                                                >
                                                    Exchange
                                                </button>
                                            )}
                                            {product.active_exchange_count > 0 && (
                                                <Link
                                                    href={`/exchange?product_id=${product.id}`}
                                                    className="text-sky-800 hover:underline underline-offset-4 transition"
                                                >
                                                    {product.active_exchange_count} listed
                                                </Link>
                                            )}
                                            {product.tier === 'prestige' && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowcaseItem({
                                                            badge: '360° / 3D Inspect',
                                                            title: product.name,
                                                            subtitle: `${product.sku} · ${product.collection?.name || 'LTJ Prestige'}`,
                                                            tier: product.tier,
                                                            product,
                                                            specs: [
                                                                ['Edition Tier', 'Prestige Couture'],
                                                                ['List Valuation', `$${Number(product.base_price).toFixed(2)} USD`],
                                                                ['Authentication', 'Serialized NFC Chip'],
                                                                ['Allocation', `${product.stock_qty} remaining`],
                                                            ],
                                                        })
                                                    }
                                                    className="inline-flex items-center gap-1 ltj-gold-ink hover:ltj-ink underline underline-offset-4 transition cursor-pointer"
                                                >
                                                    360° / 3D
                                                </button>
                                            )}
                                            {product.is_customizable && (
                                                <Link
                                                    href="/studio"
                                                    className="ltj-muted hover:ltj-ink underline underline-offset-4 transition"
                                                >
                                                    Tailor
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>

            <GlassModal
                open={Boolean(exchangeProduct)}
                onClose={() => setExchangeProduct(null)}
                badge="Circular Exchange"
                badgeIcon={Repeat}
                badgeTone="emerald"
                title={exchangeProduct?.name}
                subtitle={
                    exchangeProduct
                        ? `${exchangeProduct.sku} · List $${Number(exchangeProduct.base_price).toFixed(2)} USD · Trade-in up to ${exchangeProduct.exchange_credit_pct}%`
                        : ''
                }
            >
                {exchangeProduct && (
                    <>
                        {(errors?.asking_price || errors?.target_product_id || errors?.product_id) && (
                            <div className="mt-4 rounded-sm ltj-badge-rose px-4 py-2.5 text-xs">
                                {errors.asking_price || errors.target_product_id || errors.product_id}
                            </div>
                        )}

                        <form onSubmit={submitExchange} className="mt-5 space-y-4">
                            <div>
                                <label className="block text-xs ltj-muted mb-1.5">Exchange Option</label>
                                <select
                                    value={exchangeForm.listing_type}
                                    onChange={(e) => setExchangeForm((prev) => ({ ...prev, listing_type: e.target.value }))}
                                    className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-sm"
                                >
                                    <option value="trade_in">Trade-In for LTJ 365 Credit / Upgrade</option>
                                    <option value="swap">List for Peer-to-Peer Product Swap</option>
                                    <option value="resale">List for Escrow Resale (10% fee)</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs ltj-muted mb-1.5">Item Condition</label>
                                    <select
                                        value={exchangeForm.condition_grade}
                                        onChange={(e) =>
                                            setExchangeForm((prev) => ({ ...prev, condition_grade: e.target.value }))
                                        }
                                        className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-sm"
                                    >
                                        <option value="mint">Mint (100%)</option>
                                        <option value="excellent">Excellent (85%)</option>
                                        <option value="good">Good (70%)</option>
                                        <option value="needs_repair">Needs Repair (40%)</option>
                                    </select>
                                </div>

                                {exchangeForm.listing_type === 'resale' ? (
                                    <div>
                                        <label className="block text-xs ltj-muted mb-1.5">Asking Price (USD)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="1"
                                            value={exchangeForm.asking_price}
                                            onChange={(e) =>
                                                setExchangeForm((prev) => ({ ...prev, asking_price: e.target.value }))
                                            }
                                            className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-sm"
                                            required
                                        />
                                    </div>
                                ) : (
                                    <div>
                                        <label className="block text-xs ltj-muted mb-1.5">Desired Replacement</label>
                                        <select
                                            value={exchangeForm.target_product_id}
                                            onChange={(e) =>
                                                setExchangeForm((prev) => ({ ...prev, target_product_id: e.target.value }))
                                            }
                                            className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-sm"
                                        >
                                            <option value="">Any / Store Credit</option>
                                            {swapTargets.map((item) => (
                                                <option key={item.id} value={item.id}>
                                                    {item.name} (${Number(item.base_price).toFixed(2)})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                            </div>

                            {exchangeForm.listing_type === 'trade_in' && (
                                <div className="ltj-badge-emerald rounded-sm p-3.5 text-xs flex items-center justify-between">
                                    <span>Estimated Trade-In Valuation</span>
                                    <span className="font-mono text-sm font-semibold">
                                        ${computedTradeInCredit} LTJ 365 Credit
                                    </span>
                                </div>
                            )}

                            <div>
                                <label className="block text-xs ltj-muted mb-1.5">Notes / Fit Details</label>
                                <textarea
                                    rows={2}
                                    value={exchangeForm.description}
                                    onChange={(e) =>
                                        setExchangeForm((prev) => ({ ...prev, description: e.target.value }))
                                    }
                                    placeholder="Describe garment condition, size, or passport details..."
                                    className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-sm"
                                />
                            </div>

                            <div className="flex items-center justify-between gap-3 pt-1">
                                <Link
                                    href={`/exchange?product_id=${exchangeProduct.id}`}
                                    className="text-xs font-medium ltj-gold-ink hover:underline"
                                >
                                    View Existing Listings →
                                </Link>
                                <GlassButton type="submit" variant="primary" size="md">
                                    Submit Request
                                </GlassButton>
                            </div>
                        </form>
                    </>
                )}
            </GlassModal>

            <GlassModal
                open={Boolean(bargainProduct)}
                onClose={() => setBargainProduct(null)}
                badge="Offer a Price"
                badgeIcon={ShieldCheck}
                badgeTone="bronze"
                title={bargainProduct?.name}
                subtitle={
                    bargainProduct
                        ? `List Price: $${Number(bargainProduct.base_price).toFixed(2)} USD${
                              modalData
                                  ? ` · Max 10% Discount Floor: $${Number(modalData.floor_price).toFixed(2)} USD`
                                  : ''
                          }`
                        : ''
                }
            >
                {(modalError || errors?.offered_price) && (
                    <div className="mt-4 rounded-sm ltj-badge-rose px-4 py-2.5 text-xs">
                        {modalError || errors.offered_price}
                    </div>
                )}

                {loadingOptions && (
                    <div className="py-10 text-center text-sm ltj-muted">
                        Preparing available offer options...
                    </div>
                )}

                {!loadingOptions && modalData && !activeOffer && (
                    <form onSubmit={submitInitialOffer} className="mt-6 space-y-5">
                        <div>
                            <div className="text-xs uppercase tracking-wider ltj-muted mb-3 font-medium">
                                Select 1 of 3 Suggested Offer Prices (Up to 10% Off)
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                {(modalData.options || []).map((opt) => {
                                    const active = Number(selectedPrice) === Number(opt.price);
                                    return (
                                        <button
                                            key={opt.price}
                                            type="button"
                                            onClick={() => setSelectedPrice(opt.price)}
                                            className={`rounded-sm p-4 text-center transition duration-200 cursor-pointer active:scale-95 ${
                                                active
                                                    ? 'ltj-glass-prestige ring-2 ring-[#E7C888] scale-[1.03] ltj-ink'
                                                    : 'ltj-glass-well ltj-ink hover:border-[#E7C888]/45 hover:-translate-y-0.5'
                                            }`}
                                        >
                                            <div className="font-serif text-lg font-semibold ltj-ink">
                                                ${Number(opt.price).toFixed(2)}
                                            </div>
                                            <div className="font-mono text-[11px] text-emerald-300 mt-1">
                                                {opt.discount_pct}% off
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <GlassButton
                            type="submit"
                            variant="primary"
                            size="lg"
                            disabled={submitting || selectedPrice === null}
                            className="w-full"
                        >
                            {submitting ? 'Sending Offer...' : `Send $${Number(selectedPrice || 0).toFixed(2)} Offer`}
                        </GlassButton>
                    </form>
                )}

                {!loadingOptions && activeOffer?.status === 'pending' && (
                    <div className="mt-6 rounded-sm border border-amber-400/30 bg-amber-950/40 p-5 space-y-2">
                        <div className="font-mono text-xs uppercase tracking-wider text-amber-800 font-semibold">
                            Pending Seller Review
                        </div>
                        <div className="text-2xl font-serif ltj-ink">
                            ${Number(activeOffer.offered_price).toFixed(2)} USD
                        </div>
                        <p className="text-xs ltj-muted">
                            Attempt #{activeOffer.attempts}. If declined, you can propose a new price from here or your account dashboard.
                        </p>
                    </div>
                )}

                {!loadingOptions && activeOffer?.status === 'accepted' && (
                    <div className="mt-6 space-y-4">
                        <div className="ltj-glass-emerald rounded-sm p-5 space-y-1.5">
                            <div className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-emerald-300">
                                <CheckCircle2 className="w-4 h-4" /> Offer Accepted
                            </div>
                            <div className="text-2xl font-serif ltj-ink">
                                ${Number(activeOffer.effective_price).toFixed(2)} USD
                            </div>
                        </div>
                        <GlassButton
                            type="button"
                            variant="emerald"
                            size="lg"
                            disabled={submitting}
                            onClick={() => addBargainToBag(activeOffer.id)}
                            className="w-full"
                        >
                            {submitting
                                ? 'Adding...'
                                : `Add to Bag at $${Number(activeOffer.effective_price).toFixed(2)}`}
                        </GlassButton>
                    </div>
                )}

                {!loadingOptions && activeOffer && ['rejected', 'countered'].includes(activeOffer.status) && (
                    <div className="mt-6 space-y-5">
                        <div
                            className={`rounded-sm border p-4 space-y-1 ${
                                activeOffer.status === 'rejected'
                                    ? 'border-rose-400/30 bg-rose-950/50'
                                    : 'border-sky-400/30 bg-sky-950/40'
                            }`}
                        >
                            <div className="font-mono text-xs uppercase tracking-wider ltj-ink">
                                {activeOffer.status === 'rejected'
                                    ? `Previous Offer Declined ($${Number(activeOffer.offered_price).toFixed(2)})`
                                    : `Seller Counter-Offer: $${Number(activeOffer.counter_price).toFixed(2)} USD`}
                            </div>
                            {activeOffer.rejection_reason && (
                                <p className="text-xs text-rose-800">Seller note: {activeOffer.rejection_reason}</p>
                            )}
                        </div>

                        {activeOffer.status === 'countered' && activeOffer.counter_price && (
                            <GlassButton
                                type="button"
                                variant="emerald"
                                size="lg"
                                disabled={submitting}
                                onClick={() => acceptCounterOffer(activeOffer.id)}
                                className="w-full"
                            >
                                Accept Counter (${Number(activeOffer.counter_price).toFixed(2)})
                            </GlassButton>
                        )}

                        <form onSubmit={submitReoffer} className="space-y-3 pt-2 border-t border-[#383115]/12">
                            <label className="block font-mono text-xs uppercase tracking-wider ltj-muted">
                                Set a New Offer Price (${Number(minAllowed).toFixed(2)} – ${Number(maxAllowed).toFixed(2)} USD)
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min={minAllowed}
                                max={maxAllowed}
                                value={customPrice}
                                onChange={(e) => setCustomPrice(e.target.value)}
                                className="w-full rounded-sm ltj-input-glass px-4 py-3 text-lg font-mono font-semibold ltj-ink"
                                required
                            />
                            <GlassButton
                                type="submit"
                                variant="primary"
                                size="lg"
                                disabled={submitting}
                                className="w-full"
                            >
                                <RefreshCw className="w-3.5 h-3.5" />
                                {submitting ? 'Submitting...' : 'Submit New Price'}
                            </GlassButton>
                        </form>
                    </div>
                )}
            </GlassModal>

            <GarmentShowcase3DModal
                open={Boolean(showcaseItem)}
                onClose={() => setShowcaseItem(null)}
                item={showcaseItem}
            />
        </AppLayout>
    );
}
