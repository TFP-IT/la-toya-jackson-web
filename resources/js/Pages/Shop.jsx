import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import ProductViewsModal from '@/Components/shop/ProductViewsModal';
import LookRulerExplorer from '@/Components/shop/LookRulerExplorer';
import starUrl from '../../images/la-toya-showtime.webp';
import EditorialPageHeader from '@/Components/ui/EditorialPageHeader';
import AddButton from '@/Components/shop/AddButton';
import { useQuickAdd } from '@/lib/useQuickAdd';
import EditorialProductCard from '@/Components/home/EditorialProductCard';
import GlassButton from '@/Components/ui/GlassButton';
import GlassModal from '@/Components/ui/GlassModal';
import { CheckCircle2, RefreshCw, Repeat, Ruler, Search, ShieldCheck, Tag } from 'lucide-react';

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
    onlyCustomizable = false,
    userBargains = {},
    exchangeableProducts = [],
}) {
    const { auth, currency, errors, wishlistProductIds = [] } = usePage().props;
    const rate = currency?.rate || 1;
    const symbol = currency?.symbol || '$';

    const quickAdd = useQuickAdd();
    const [sort, setSort] = useState('featured');
    const [searchInput, setSearchInput] = useState(searchQuery || '');
    const [showLookRuler, setShowLookRuler] = useState(false);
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
        { key: 'all', label: 'Everything' },
        { key: 'fast', label: 'Every 45 days' },
        { key: 'prestige', label: 'Prestige' },
    ];

    const categoryPills = [
        { key: 'all', label: 'All' },
        { key: 'glasses', label: 'Glasses' },
        { key: 'clothes', label: 'Clothes' },
        { key: 'bags', label: 'Bags' },
        { key: 'pants', label: 'Pants' },
        { key: 'shoes', label: 'Shoes' },
    ];

    // Changing one filter keeps the others, so choices add up instead of resetting.
    const filterHref = (change) => {
        const next = {
            q: searchQuery,
            tier: activeTier,
            category: activeCategory,
            bargain: onlyBargain,
            customizable: onlyCustomizable,
            ...change,
        };
        const params = new URLSearchParams();
        if (next.q) params.set('q', next.q);
        if (next.tier && next.tier !== 'all') params.set('tier', next.tier);
        if (next.category && next.category !== 'all') params.set('category', next.category);
        if (next.bargain) params.set('bargain', '1');
        if (next.customizable) params.set('customizable', '1');
        const qs = params.toString();
        return qs ? `/shop?${qs}` : '/shop';
    };

    const submitSearch = (e) => {
        e.preventDefault();
        router.visit(filterHref({ q: searchInput.trim() }), { preserveScroll: true });
    };

    const hasFilters = filterHref({}) !== '/shop';
    const activePill = categoryPills.find((pill) => pill.key === activeCategory);
    const heading =
        activeCategory === 'all'
            ? 'Shop'
            : activePill?.label || products[0]?.category?.name || activeCategory.replaceAll('-', ' ').replace(/^./, (c) => c.toUpperCase());

    const priceOf = (product) => Number(product.final_price ?? product.base_price ?? 0);
    const sorters = {
        low: (a, b) => priceOf(a) - priceOf(b),
        high: (a, b) => priceOf(b) - priceOf(a),
        rated: (a, b) => Number(b.avg_rating || 0) - Number(a.avg_rating || 0),
    };
    const sortedProducts = sorters[sort] ? [...products].sort(sorters[sort]) : products;

    // A plain list beside the grid on desktop, a row of chips on a phone.
    const sideLink = (active) =>
        `flex items-center gap-3 text-base cursor-pointer whitespace-nowrap lg:py-2 max-lg:h-11 max-lg:px-4 max-lg:rounded-full max-lg:border ${
            active ? 'font-semibold max-lg:border-ink' : 'hover:text-cobalt max-lg:border-ink/20'
        }`;
    const sideDot = (active, square = false) =>
        `w-4.5 h-4.5 shrink-0 max-lg:hidden ${square ? 'rounded-[5px]' : 'rounded-full'} ${
            active ? 'border-[5px] border-cobalt' : 'border-[1.5px] border-[#967582]'
        }`;

    const toggleWishlist = (productId) => {
        if (!auth?.user) {
            router.visit('/login');
            return;
        }
        router.post(`/wishlist/${productId}/toggle`, {}, { preserveScroll: true });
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
                    className="inline-flex items-center gap-1.5 text-xs font-medium ltj-badge-emerald hover:brightness-95 px-3 min-h-9 rounded-full transition cursor-pointer"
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
                className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 min-h-9 rounded-full transition cursor-pointer ${meta.cls}`}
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

            <div className="ltj-page py-4">
                <EditorialPageHeader
                    title={heading}
                    figure={{ src: starUrl, alt: 'La Toya Jackson in a silver coat, pointing up' }}
                    className="!mb-6"
                    actions={
                    <form onSubmit={submitSearch} className="relative w-[min(78vw,24rem)] text-ink" role="search">
                        <label>
                            <span className="sr-only">Search the shop</span>
                            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
                            <input
                                type="search"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                autoComplete="off"
                                placeholder="Search pieces or SKUs"
                                className="w-full h-12 ltj-input-glass !rounded-full pl-12 pr-5 text-base"
                            />
                        </label>
                    </form>
                    }
                />

                <nav className="ltj-scroll-x mt-6 gap-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap" aria-label="Categories">
                    {categoryPills.map((pill) => (
                        <Link
                            key={pill.key}
                            href={filterHref({ category: pill.key })}
                            aria-current={activeCategory === pill.key ? 'page' : undefined}
                            className={`ltj-chip shrink-0 text-base ${activeCategory === pill.key ? 'is-on' : ''}`}
                        >
                            {pill.label}
                        </Link>
                    ))}
                </nav>

                <div className="mt-6 lg:mt-8 grid lg:grid-cols-[13rem_1fr] gap-x-10">
                    <aside aria-label="Filters" className="max-lg:mb-5">
                        <div className="lg:sticky lg:top-24 max-lg:flex max-lg:overflow-x-auto max-lg:gap-2 max-lg:-mx-4 max-lg:px-4 max-lg:[scrollbar-width:none]">
                            <h2 className="font-semibold text-base mb-2 max-lg:hidden">Collection</h2>
                            {filters.map((filter) => {
                                const active = activeTier === filter.key;
                                return (
                                    <Link key={filter.key} href={filterHref({ tier: filter.key })} aria-current={active ? 'page' : undefined} className={sideLink(active)}>
                                        <span className={sideDot(active)} aria-hidden="true" />
                                        {filter.label}
                                    </Link>
                                );
                            })}
                            <h2 className="font-semibold text-base mt-7 mb-2 max-lg:hidden">Options</h2>
                            <Link href={filterHref({ bargain: !onlyBargain })} aria-pressed={onlyBargain} role="button" className={sideLink(onlyBargain)}>
                                <span className={sideDot(onlyBargain, true)} aria-hidden="true" />
                                Make an offer
                            </Link>
                            <Link href={filterHref({ customizable: !onlyCustomizable })} aria-pressed={onlyCustomizable} role="button" className={sideLink(onlyCustomizable)}>
                                <span className={sideDot(onlyCustomizable, true)} aria-hidden="true" />
                                Can be customised
                            </Link>
                        </div>
                    </aside>

                    <div>
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-5">
                            <p className="text-base text-muted" aria-live="polite">
                                {products.length} {products.length === 1 ? 'piece' : 'pieces'}
                                {searchQuery ? ` for “${searchQuery}”` : ''}
                                {hasFilters && (
                                    <Link href="/shop" className="ml-3 text-cobalt font-medium hover:underline underline-offset-4">
                                        Clear all
                                    </Link>
                                )}
                            </p>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setShowLookRuler((shown) => !shown)}
                                    aria-expanded={showLookRuler}
                                    className="ltj-btn-glass inline-flex items-center gap-2 px-4 h-11 text-base cursor-pointer max-sm:hidden"
                                >
                                    <Ruler className="w-4 h-4" /> {showLookRuler ? 'Hide look view' : 'Look view'}
                                </button>
                                <select
                                    aria-label="Sort by"
                                    value={sort}
                                    onChange={(e) => setSort(e.target.value)}
                                    className="ltj-input-glass !rounded-full h-11 pl-4 pr-3 text-base cursor-pointer"
                                >
                                    <option value="featured">Featured</option>
                                    <option value="low">Price, low to high</option>
                                    <option value="high">Price, high to low</option>
                                    <option value="rated">Best rated</option>
                                </select>
                            </div>
                        </div>

                        {showLookRuler && (
                            <LookRulerExplorer products={products} activeCategory={activeCategory} symbol={symbol} rate={rate} />
                        )}

                        {products.length === 0 && (
                            <div className="rounded-3xl bg-fog px-6 py-16 text-center">
                                <h2 className="font-serif text-2xl">Nothing matches that yet</h2>
                                <p className="mt-2 text-base text-muted">Try another word, or remove a filter.</p>
                                <Link href="/shop" className="ltj-btn-primary mt-6 inline-flex items-center px-6 h-12 text-base font-medium">
                                    Show everything
                                </Link>
                            </div>
                        )}

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-3 sm:gap-x-5 gap-y-9">
                            {sortedProducts.map((product) => (
                            <EditorialProductCard
                                key={product.id}
                                product={product}
                                isWishlisted={wishlistProductIds.includes(product.id)}
                                onToggleWishlist={(_e, id) => toggleWishlist(id)}
                                actionSlot={<AddButton product={product} quickAdd={quickAdd} />}
                                footerSlot={
                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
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
                                                className="underline underline-offset-4 transition"
                                            >
                                                {product.active_exchange_count} listed
                                            </Link>
                                        )}
                                        {product.tier === 'prestige' && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowcaseItem({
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
                                                All photos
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
                                }
                            />
                            ))}
                        </div>
                    </div>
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
                                <label className="block text-base mb-1.5">Exchange Option</label>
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
                                    <label className="block text-base mb-1.5">Item Condition</label>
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
                                        <label className="block text-base mb-1.5">Asking Price (USD)</label>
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
                                        <label className="block text-base mb-1.5">Desired Replacement</label>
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
                                <label className="block text-base mb-1.5">Notes / Fit Details</label>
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
                            <div className="text-xs ltj-muted mb-3 font-medium">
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
                                                    ? 'ltj-glass-prestige ring-2 ring-cobalt scale-[1.03] ltj-ink'
                                                    : 'ltj-glass-well ltj-ink hover:border-cobalt/45 hover:-translate-y-0.5'
                                            }`}
                                        >
                                            <div className="font-serif text-lg font-semibold ltj-ink">
                                                ${Number(opt.price).toFixed(2)}
                                            </div>
                                            <div className="font-mono text-xs text-ink mt-1">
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
                    <div className="mt-6 rounded-sm ltj-badge-amber p-5 space-y-2">
                        <div className="font-mono text-xs text-ink font-semibold">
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
                            <div className="inline-flex items-center gap-1.5 font-mono text-xs text-ink">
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
                            className={`p-4 space-y-1 ${
                                activeOffer.status === 'rejected'
                                    ? 'ltj-badge-rose'
                                    : 'ltj-badge-sky'
                            }`}
                        >
                            <div className="font-mono text-xs ltj-ink">
                                {activeOffer.status === 'rejected'
                                    ? `Previous Offer Declined ($${Number(activeOffer.offered_price).toFixed(2)})`
                                    : `Seller Counter-Offer: $${Number(activeOffer.counter_price).toFixed(2)} USD`}
                            </div>
                            {activeOffer.rejection_reason && (
                                <p className="text-xs text-danger">Seller note: {activeOffer.rejection_reason}</p>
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

                        <form onSubmit={submitReoffer} className="space-y-3 pt-2 border-t border-ink/12">
                            <label className="block font-mono text-xs ltj-muted">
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

            <ProductViewsModal
                open={Boolean(showcaseItem)}
                onClose={() => setShowcaseItem(null)}
                item={showcaseItem}
            />
        </AppLayout>
    );
}
