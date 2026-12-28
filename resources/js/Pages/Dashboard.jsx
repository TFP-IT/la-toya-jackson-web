import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Award, CheckCircle2, Coins, Heart, HeartHandshake, MapPin, Plus, Repeat, ShoppingBag, Star, Tag, Trash2, Truck, UserCheck } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import MemberPassCard from '@/Components/shop/MemberPassCard';
import AnimatedCounter from '@/Components/ui/AnimatedCounter';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import GlassModal from '@/Components/ui/GlassModal';
import MotionReveal from '@/Components/ui/MotionReveal';
import ProductVisualStage from '@/Components/ui/ProductVisualStage';

export default function Dashboard({
    transactions = [],
    humanityImpacts = [],
    orders = [],
    bargainOffers = [],
    exchangeRequests = [],
    exchangeableProducts = [],
    wishlists = [],
    addresses = [],
    initialTab = 'overview',
}) {
    const { auth, loyalty, errors, currency } = usePage().props;
    const user = auth?.user;
    const [activeTab, setActiveTab] = useState(
        ['overview', 'orders', 'wishlist', 'account'].includes(initialTab) ? initialTab : 'overview'
    );
    const [reofferPrices, setReofferPrices] = useState({});
    const [showAddressForm, setShowAddressForm] = useState(false);

    const addressForm = useForm({
        label: 'WORK',
        recipient_name: user?.name || '',
        phone: '',
        address_line_1: '',
        address_line_2: '',
        city: '',
        postal_code: '',
        country: 'United States',
        is_default: false,
    });

    const [exchangeTarget, setExchangeTarget] = useState(null);
    const [exchangeForm, setExchangeForm] = useState({
        target_product_id: '',
        condition_grade: 'mint',
        exchange_reason: 'size_or_fit',
        description: '',
    });

    const submitReoffer = (offer) => {
        const price = Number(reofferPrices[offer.id] ?? offer.floor_price ?? offer.offered_price);
        router.patch(`/bargains/${offer.id}/reoffer`, { offered_price: price }, { preserveScroll: true });
    };

    const openOrderExchange = (order, item) => {
        const defaultTarget =
            exchangeableProducts.find((p) => p.id !== item.product_id)?.id || exchangeableProducts[0]?.id || '';
        setExchangeTarget({ order, item });
        setExchangeForm({
            target_product_id: defaultTarget,
            condition_grade: 'mint',
            exchange_reason: 'size_or_fit',
            description: '',
        });
    };

    const submitOrderExchange = (e) => {
        e.preventDefault();
        if (!exchangeTarget) return;

        router.post(
            `/orders/${exchangeTarget.order.id}/items/${exchangeTarget.item.id}/exchange`,
            exchangeForm,
            {
                preserveScroll: true,
                onSuccess: () => setExchangeTarget(null),
            }
        );
    };

    const saveAddress = (e) => {
        e.preventDefault();
        addressForm.post('/addresses', {
            preserveScroll: true,
            onSuccess: () => {
                setShowAddressForm(false);
                addressForm.reset('address_line_1', 'address_line_2', 'city', 'postal_code');
            },
        });
    };

    const setDefaultAddress = (addressId) => {
        router.patch(`/addresses/${addressId}/default`, {}, { preserveScroll: true });
    };

    const deleteAddress = (addressId) => {
        router.delete(`/addresses/${addressId}`, { preserveScroll: true });
    };

    const toggleWishlist = (productId) => {
        router.post(`/wishlist/${productId}/toggle`, {}, { preserveScroll: true });
    };

    const quickAddToBag = (productId) => {
        router.post('/cart', { product_id: productId, quantity: 1 }, { preserveScroll: true });
    };

    const selectedReplacement = exchangeableProducts.find(
        (prod) => String(prod.id) === String(exchangeForm.target_product_id)
    );
    const orderExchangeDiff =
        exchangeTarget && selectedReplacement
            ? Number((Number(selectedReplacement.base_price) - Number(exchangeTarget.item.unit_price)).toFixed(2))
            : 0;

    const tabs = [
        { key: 'overview', label: 'Tier & Overview', icon: Star },
        { key: 'orders', label: 'Orders', count: orders.length, icon: Truck },
        { key: 'wishlist', label: 'Wishlist', count: wishlists.length, icon: Heart },
        { key: 'account', label: 'Addresses & Account', count: addresses.length, icon: MapPin },
    ];

    const renderOrderCard = (order) => {
        const stage = order.order_stage || {
            step: 2,
            label: order.fulfillment_status,
            next_label: null,
            is_cancelled: false,
            steps: ['Placed', 'Preparing', 'On the way', 'Delivered'],
        };

        return (
            <div key={order.id} className="rounded-sm ltj-glass-well p-5 space-y-4 border border-[#383115]/14">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-wrap">
                        <span className="font-mono text-xs ltj-gold-ink font-medium">
                            {order.order_number}
                        </span>
                        <span className="uppercase text-[10px] px-2.5 py-0.5 rounded-sm bg-[#383115]/8 border border-[#383115]/16 ltj-ink">
                            {order.order_type}
                        </span>
                        <span className="font-mono uppercase text-[10px] text-emerald-800">
                            {stage.label}
                        </span>
                    </div>
                    <div className="font-mono text-xs ltj-muted">
                        Total:{' '}
                        <strong className="ltj-ink">
                            ${Number(order.total_amount).toFixed(2)}
                        </strong>
                        {Number(order.delivery_fee) > 0 && ` · Shipping: $${Number(order.delivery_fee).toFixed(2)}`}
                        {order.humanity_contribution_id && ` · Impact: ${order.humanity_contribution_id}`}
                    </div>
                </div>

                {/* 4-Step Gold Shipment Milestone Stepper */}
                {!stage.is_cancelled && (
                    <div className="space-y-1.5">
                        <div className="grid grid-cols-4 gap-2 items-center">
                            {stage.steps.map((stepLabel, idx) => {
                                const stepNum = idx + 1;
                                const active = stepNum <= stage.step;
                                return (
                                    <div key={stepLabel} className="flex flex-col gap-1">
                                        <div
                                            className={`h-1.5 rounded-sm transition-all ${
                                                active
                                                    ? 'bg-gradient-to-r from-[#A87E37] via-[#F4DCA7] to-[#E7C888]'
                                                    : 'bg-[#383115]/8'
                                            }`}
                                        />
                                        <span
                                            className={`font-mono text-[9px] uppercase tracking-wider ${
                                                active ? 'ltj-gold-ink' : 'ltj-muted/60'
                                            }`}
                                        >
                                            {stepLabel}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {order.items?.length > 0 && (
                    <div className="pt-3 border-t border-[#383115]/14 space-y-2">
                        {order.items.map((item) => (
                            <div
                                key={item.id}
                                className="flex flex-wrap items-center justify-between gap-3 text-xs"
                            >
                                <div>
                                    <span className="ltj-ink font-medium">
                                        {item.product_name}
                                    </span>
                                    <span className="font-mono ltj-muted ml-2">
                                        ({item.sku}) · Qty {item.quantity} · $
                                        {Number(item.unit_price).toFixed(2)}
                                    </span>
                                    {item.customization_snapshot?.monogram && (
                                        <span className="ml-2 font-serif italic ltj-gold-ink">
                                            Engraving: {item.customization_snapshot.monogram}
                                        </span>
                                    )}
                                </div>
                                {item.can_exchange ? (
                                    <GlassButton
                                        type="button"
                                        variant="glass"
                                        size="sm"
                                        onClick={() => openOrderExchange(order, item)}
                                    >
                                        <Repeat className="w-3 h-3 ltj-gold-ink" /> Exchange Product
                                    </GlassButton>
                                ) : item.has_exchange_request ? (
                                    <span className="font-mono text-emerald-800 text-[11px]">
                                        Exchange Requested
                                    </span>
                                ) : null}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    return (
        <AppLayout>
            <Head title="Member Account" />

            <div className="max-w-7xl mx-auto px-6 py-12 md:py-16 space-y-10">
                {/* Member Hero + Interactive 3D Flipping Lanyard Pass */}
                <div className="grid lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-8 space-y-6">
                        <div>
                            <span className="font-mono text-[10px] uppercase tracking-[0.24em] ltj-gold-ink">
                                Member Backstage Hub
                            </span>
                            <h1 className="mt-2 font-serif text-4xl md:text-5xl ltj-ink">
                                Welcome back, {user?.name}
                            </h1>
                            <p className="mt-2 text-sm ltj-muted max-w-2xl">
                                Manage your holographic Backstage pass, tier milestones, delivery addresses, wishlist items, price offers, exchanges, and verified order impacts.
                            </p>
                        </div>

                        {/* Sub-Navigation Underline Tabs */}
                        <div className="flex flex-wrap items-center gap-6 border-b border-[#383115]/15">
                            {tabs.map((tab) => {
                                const Icon = tab.icon;
                                const active = activeTab === tab.key;
                                return (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`inline-flex items-center gap-2 pb-3 -mb-px border-b-2 text-xs uppercase tracking-[0.14em] transition cursor-pointer whitespace-nowrap ${
                                            active
                                                ? 'border-[#383115] ltj-ink font-semibold'
                                                : 'border-transparent ltj-muted hover:ltj-ink'
                                        }`}
                                    >
                                        <Icon className="w-3.5 h-3.5" />
                                        <span>{tab.label}</span>
                                        {tab.count !== undefined && (
                                            <span className="px-1.5 py-0.5 rounded-sm bg-[#383115]/8 text-[10px] ltj-ink tabular-nums">
                                                {tab.count}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        {/* KPI Summary Cards */}
                        <div className="grid sm:grid-cols-3 gap-4">
                            <GlassCard variant="prestige" tilt className="p-5">
                                <div className="flex items-center justify-between ltj-gold-ink font-mono text-[10px] uppercase tracking-[0.16em]">
                                    <span>LTJ Points</span>
                                    <Coins className="w-4 h-4" />
                                </div>
                                <div className="mt-3 text-3xl font-serif ltj-ink">
                                    <AnimatedCounter value={Number(user?.points_balance || 0)} />
                                </div>
                                <p className="mt-1 text-[11px] ltj-muted">
                                    {loyalty?.current?.name || user?.membership_tier} status
                                </p>
                            </GlassCard>

                            <GlassCard variant="elevated" tilt className="p-5">
                                <div className="flex items-center justify-between ltj-muted font-mono text-[10px] uppercase tracking-[0.16em]">
                                    <span>Store Credit</span>
                                    <Award className="w-4 h-4 ltj-gold-ink" />
                                </div>
                                <div className="mt-3 text-3xl font-serif ltj-gold-ink">
                                    <AnimatedCounter
                                        value={Number(user?.anniversary_credit_balance || 0)}
                                        decimals={2}
                                        prefix="$"
                                    />
                                </div>
                                <p className="mt-1 text-[11px] ltj-muted">Anniversary & trade-in balance</p>
                            </GlassCard>

                            <GlassCard variant="emerald" tilt className="p-5">
                                <div className="flex items-center justify-between text-emerald-800 font-mono text-[10px] uppercase tracking-[0.16em]">
                                    <span>Humanity Impacts</span>
                                    <HeartHandshake className="w-4 h-4" />
                                </div>
                                <div className="mt-3 text-3xl font-serif ltj-ink">
                                    <AnimatedCounter value={humanityImpacts.length} />
                                </div>
                                <p className="mt-1 text-[11px] ltj-muted">Order-matched allocations</p>
                            </GlassCard>
                        </div>
                    </div>

                    <div className="lg:col-span-4">
                        <MemberPassCard user={user} loyalty={loyalty} />
                    </div>
                </div>

                {/* WISHLIST TAB */}
                {activeTab === 'wishlist' && (
                    <MotionReveal>
                        <GlassCard className="p-6 md:p-8 space-y-6">
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <h2 className="font-serif text-2xl ltj-ink flex items-center gap-2">
                                        <Heart className="w-5 h-5 text-rose-700" /> My Wishlist ({wishlists.length})
                                    </h2>
                                    <p className="text-xs ltj-muted mt-1">
                                        Saved silhouettes across capsules ready to move into your bag.
                                    </p>
                                </div>
                                <GlassButton href="/shop" variant="glass" size="sm">
                                    Browse More Pieces
                                </GlassButton>
                            </div>

                            {wishlists.length > 0 ? (
                                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                                    {wishlists.map((wish) => {
                                        const prod = wish.product;
                                        if (!prod) {
                                            return null;
                                        }
                                        return (
                                            <div key={wish.id} className="ltj-glass-well rounded-sm p-4 flex flex-col justify-between gap-4 border border-[#383115]/14">
                                                <div className="relative">
                                                    <Link href={`/products/${prod.slug}`}>
                                                        <ProductVisualStage product={prod} heightClass="h-60" />
                                                    </Link>
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleWishlist(prod.id)}
                                                        className="absolute top-2.5 right-2.5 w-8 h-8 rounded-sm bg-rose-600/90 border border-rose-400 text-white flex items-center justify-center hover:bg-rose-700 transition cursor-pointer"
                                                        aria-label="Remove from wishlist"
                                                    >
                                                        <Heart className="w-3.5 h-3.5 fill-current" />
                                                    </button>
                                                </div>

                                                <div>
                                                    <Link
                                                        href={`/products/${prod.slug}`}
                                                        className="font-serif text-lg ltj-ink hover:ltj-gold-ink line-clamp-1"
                                                    >
                                                        {prod.name}
                                                    </Link>
                                                    <div className="mt-2 flex items-center justify-between">
                                                        <span className="font-mono text-sm font-semibold ltj-gold-ink tabular-nums">
                                                            {currency?.symbol || '$'}
                                                            {(Number(prod.final_price || prod.base_price || 0) * (currency?.rate || 1)).toLocaleString(
                                                                undefined,
                                                                { minimumFractionDigits: 2, maximumFractionDigits: 2 }
                                                            )}
                                                        </span>
                                                        <GlassButton
                                                            type="button"
                                                            variant="primary"
                                                            size="sm"
                                                            onClick={() => quickAddToBag(prod.id)}
                                                        >
                                                            + Add
                                                        </GlassButton>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <p className="text-sm ltj-muted py-6 text-center">
                                    Your wishlist is empty. Tap the heart icon on any catalog or runway look to save it here.
                                </p>
                            )}
                        </GlassCard>
                    </MotionReveal>
                )}

                {/* ADDRESSES & ACCOUNT TAB */}
                {activeTab === 'account' && (
                    <MotionReveal>
                        <GlassCard className="p-6 md:p-8 space-y-6">
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <h2 className="font-serif text-2xl ltj-ink flex items-center gap-2">
                                        <MapPin className="w-5 h-5 ltj-gold-ink" /> My Delivery Addresses
                                    </h2>
                                    <p className="text-xs ltj-muted mt-1">
                                        Saved addresses auto-fill during checkout.
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <GlassButton href="/profile" variant="glass" size="sm">
                                        <UserCheck className="w-3.5 h-3.5 ltj-gold-ink" /> Sizing Profile
                                    </GlassButton>
                                    <GlassButton
                                        type="button"
                                        variant="primary"
                                        size="sm"
                                        onClick={() => setShowAddressForm((s) => !s)}
                                    >
                                        <Plus className="w-3.5 h-3.5" /> Add Address
                                    </GlassButton>
                                </div>
                            </div>

                            {showAddressForm && (
                                <form onSubmit={saveAddress} className="ltj-glass-well rounded-sm p-5 space-y-3 border border-[#E7C888]/30">
                                    <div className="grid sm:grid-cols-3 gap-3">
                                        <input
                                            type="text"
                                            value={addressForm.data.label}
                                            onChange={(e) => addressForm.setData('label', e.target.value)}
                                            placeholder="Label (HOME / WORK)"
                                            className="rounded-sm ltj-input-glass px-3.5 py-2 text-xs"
                                            required
                                        />
                                        <input
                                            type="text"
                                            value={addressForm.data.recipient_name}
                                            onChange={(e) => addressForm.setData('recipient_name', e.target.value)}
                                            placeholder="Recipient Name"
                                            className="rounded-sm ltj-input-glass px-3.5 py-2 text-xs"
                                            required
                                        />
                                        <input
                                            type="text"
                                            value={addressForm.data.phone}
                                            onChange={(e) => addressForm.setData('phone', e.target.value)}
                                            placeholder="Phone"
                                            className="rounded-sm ltj-input-glass px-3.5 py-2 text-xs"
                                        />
                                    </div>
                                    <input
                                        type="text"
                                        value={addressForm.data.address_line_1}
                                        onChange={(e) => addressForm.setData('address_line_1', e.target.value)}
                                        placeholder="Street Address"
                                        className="w-full rounded-sm ltj-input-glass px-3.5 py-2 text-xs"
                                        required
                                    />
                                    <div className="grid sm:grid-cols-3 gap-3">
                                        <input
                                            type="text"
                                            value={addressForm.data.city}
                                            onChange={(e) => addressForm.setData('city', e.target.value)}
                                            placeholder="City"
                                            className="rounded-sm ltj-input-glass px-3.5 py-2 text-xs"
                                            required
                                        />
                                        <input
                                            type="text"
                                            value={addressForm.data.postal_code}
                                            onChange={(e) => addressForm.setData('postal_code', e.target.value)}
                                            placeholder="Postal Code"
                                            className="rounded-sm ltj-input-glass px-3.5 py-2 text-xs"
                                        />
                                        <input
                                            type="text"
                                            value={addressForm.data.country}
                                            onChange={(e) => addressForm.setData('country', e.target.value)}
                                            placeholder="Country"
                                            className="rounded-sm ltj-input-glass px-3.5 py-2 text-xs"
                                            required
                                        />
                                    </div>
                                    <label className="flex items-center gap-2 text-xs ltj-ink cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={addressForm.data.is_default}
                                            onChange={(e) => addressForm.setData('is_default', e.target.checked)}
                                        />
                                        Set as default delivery address
                                    </label>
                                    <GlassButton type="submit" variant="primary" size="sm" disabled={addressForm.processing}>
                                        Save Delivery Address
                                    </GlassButton>
                                </form>
                            )}

                            <div className="grid md:grid-cols-2 gap-4">
                                {addresses.map((addr) => (
                                    <div
                                        key={addr.id}
                                        className={`rounded-sm p-5 border flex flex-col justify-between gap-4 ${
                                            addr.is_default
                                                ? 'ltj-glass-prestige border-[#E7C888]/60'
                                                : 'ltj-glass-well border-[#383115]/14'
                                        }`}
                                    >
                                        <div>
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="font-mono text-xs font-bold uppercase tracking-wider ltj-gold-ink">
                                                    {addr.label}
                                                </span>
                                                {addr.is_default && (
                                                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-800">
                                                        <CheckCircle2 className="w-3 h-3" /> Default
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-sm font-medium ltj-ink mt-2">
                                                {addr.recipient_name}
                                            </div>
                                            <div className="text-xs ltj-muted mt-1">
                                                {addr.address_line_1}
                                                {addr.address_line_2 ? `, ${addr.address_line_2}` : ''}
                                            </div>
                                            <div className="text-xs ltj-muted">
                                                {addr.city}
                                                {addr.postal_code ? ` ${addr.postal_code}` : ''}, {addr.country}
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between pt-3 border-t border-[#383115]/14">
                                            {!addr.is_default ? (
                                                <button
                                                    type="button"
                                                    onClick={() => setDefaultAddress(addr.id)}
                                                    className="font-mono text-[11px] ltj-gold-ink hover:underline cursor-pointer"
                                                >
                                                    Make Default
                                                </button>
                                            ) : (
                                                <span className="font-mono text-[10px] ltj-muted">Primary Address</span>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => deleteAddress(addr.id)}
                                                className="p-1.5 rounded-lg ltj-muted hover:text-rose-700 hover:bg-[#383115]/8 cursor-pointer"
                                                aria-label="Delete address"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                {addresses.length === 0 && (
                                    <p className="text-sm ltj-muted">No saved addresses yet.</p>
                                )}
                            </div>
                        </GlassCard>
                    </MotionReveal>
                )}

                {/* ORDERS TAB OR OVERVIEW ORDER HISTORY */}
                {(activeTab === 'orders' || activeTab === 'overview') && (
                    <MotionReveal>
                        <GlassCard className="p-6 md:p-7">
                            <div className="flex items-center justify-between mb-5">
                                <h2 className="font-serif text-2xl ltj-ink flex items-center gap-2">
                                    <ShoppingBag className="w-5 h-5 ltj-gold-ink" />
                                    {activeTab === 'orders' ? 'My Orders' : 'Latest Orders & Tracking'}
                                </h2>
                                {activeTab === 'overview' && orders.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('orders')}
                                        className="font-mono text-xs ltj-gold-ink hover:underline cursor-pointer"
                                    >
                                        All {orders.length}
                                    </button>
                                )}
                            </div>
                            <div className="space-y-4">
                                {(activeTab === 'orders' ? orders : orders.slice(0, 3)).map((order) =>
                                    renderOrderCard(order)
                                )}
                                {orders.length === 0 && (
                                    <p className="py-4 ltj-muted text-center text-sm">No orders yet.</p>
                                )}
                            </div>
                        </GlassCard>
                    </MotionReveal>
                )}

                {/* OVERVIEW: PRICE OFFERS, EXCHANGES, HUMANITY & WALLET */}
                {activeTab === 'overview' && (
                    <>
                        {bargainOffers.length > 0 && (
                            <MotionReveal>
                                <GlassCard variant="prestige" className="p-6 md:p-7">
                                    <h2 className="font-serif text-2xl ltj-ink mb-5 flex items-center gap-2">
                                        <Tag className="w-5 h-5 ltj-gold-ink" /> Price Offers
                                    </h2>
                                    {errors?.offered_price && (
                                        <div className="mb-4 rounded-sm ltj-badge-rose px-4 py-2 text-xs">
                                            {errors.offered_price}
                                        </div>
                                    )}
                                    <div className="space-y-3">
                                        {bargainOffers.map((offer) => {
                                            const minAllowed = offer.floor_price ?? 1;
                                            const maxAllowed = offer.product
                                                ? Number((Number(offer.product.base_price) - 0.01).toFixed(2))
                                                : undefined;
                                            const isExpired = Boolean(offer.is_expired && !offer.redeemed_at);
                                            const displayStatus = isExpired ? 'expired' : offer.status;
                                            return (
                                                <div
                                                    key={offer.id}
                                                    className="rounded-sm ltj-glass-panel p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-transform duration-200 hover:-translate-y-0.5"
                                                >
                                                    <div>
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-mono text-xs ltj-gold-ink">
                                                                {offer.product?.sku}
                                                            </span>
                                                            <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-sm ltj-glass-well ltj-ink">
                                                                {displayStatus}
                                                            </span>
                                                            <span className="font-mono text-[10px] ltj-muted">
                                                                Attempt #{offer.attempts}
                                                            </span>
                                                        </div>
                                                        <div className="text-sm font-medium ltj-ink mt-1">
                                                            {offer.product?.name}
                                                        </div>
                                                        <div className="text-xs ltj-muted mt-0.5">
                                                            List: ${Number(offer.product?.base_price || 0).toFixed(2)} · Offered: $
                                                            {Number(offer.offered_price).toFixed(2)}
                                                            {offer.counter_price &&
                                                                ` · Counter: $${Number(offer.counter_price).toFixed(2)}`}
                                                        </div>
                                                        {offer.rejection_reason && (
                                                            <div className="text-xs text-rose-800 mt-1">
                                                                Seller note: {offer.rejection_reason}
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="flex flex-wrap items-center gap-2">
                                                        {offer.is_redeemable && (
                                                            <GlassButton
                                                                type="button"
                                                                variant="emerald"
                                                                size="sm"
                                                                onClick={() => router.post(`/bargains/${offer.id}/add-to-cart`)}
                                                            >
                                                                Add to Bag (${Number(offer.effective_price).toFixed(2)})
                                                            </GlassButton>
                                                        )}

                                                        {offer.redeemed_at && (
                                                            <span className="font-mono text-xs text-emerald-800">Redeemed</span>
                                                        )}

                                                        {isExpired && (
                                                            <GlassButton href="/shop" variant="glass" size="sm">
                                                                Start Fresh Offer
                                                            </GlassButton>
                                                        )}

                                                        {offer.status === 'countered' && offer.counter_price && !isExpired && (
                                                            <GlassButton
                                                                type="button"
                                                                variant="emerald"
                                                                size="sm"
                                                                onClick={() =>
                                                                    router.post(
                                                                        `/bargains/${offer.id}/accept-counter`,
                                                                        {},
                                                                        { preserveScroll: true }
                                                                    )
                                                                }
                                                            >
                                                                Accept ${Number(offer.counter_price).toFixed(2)}
                                                            </GlassButton>
                                                        )}

                                                        {['rejected', 'countered'].includes(offer.status) &&
                                                            !offer.redeemed_at &&
                                                            !isExpired && (
                                                                <div className="flex items-center gap-2">
                                                                    <input
                                                                        type="number"
                                                                        step="0.01"
                                                                        min={minAllowed}
                                                                        max={maxAllowed}
                                                                        value={reofferPrices[offer.id] ?? minAllowed}
                                                                        onChange={(e) =>
                                                                            setReofferPrices((p) => ({
                                                                                ...p,
                                                                                [offer.id]: e.target.value,
                                                                            }))
                                                                        }
                                                                        className="w-28 rounded-sm ltj-input-glass px-3 py-1.5 text-xs font-mono"
                                                                    />
                                                                    <GlassButton
                                                                        type="button"
                                                                        variant="primary"
                                                                        size="sm"
                                                                        onClick={() => submitReoffer(offer)}
                                                                    >
                                                                        Set New Price
                                                                    </GlassButton>
                                                                </div>
                                                            )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </GlassCard>
                            </MotionReveal>
                        )}

                        {exchangeRequests.length > 0 && (
                            <MotionReveal>
                                <GlassCard variant="emerald" className="p-6 md:p-7">
                                    <h2 className="font-serif text-2xl ltj-ink mb-5 flex items-center gap-2">
                                        <Repeat className="w-5 h-5 text-emerald-800" /> Exchanges & Trade-Ins
                                    </h2>
                                    <div className="space-y-3">
                                        {exchangeRequests.map((ex) => (
                                            <div
                                                key={ex.id}
                                                className="rounded-sm ltj-glass-panel p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-transform duration-200 hover:-translate-y-0.5"
                                            >
                                                <div>
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-sm ltj-badge-emerald">
                                                            {ex.listing_type.replaceAll('_', ' ')}
                                                        </span>
                                                        <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded-sm ltj-glass-well ltj-ink">
                                                            {ex.status.replaceAll('_', ' ')}
                                                        </span>
                                                        {ex.order?.order_number && (
                                                            <span className="font-mono text-[11px] ltj-muted">
                                                                Orig: {ex.order.order_number}
                                                            </span>
                                                        )}
                                                        {ex.settlement_order?.order_number && (
                                                            <span className="font-mono text-[11px] ltj-gold-ink">
                                                                Replacement: {ex.settlement_order.order_number} (
                                                                {ex.settlement_order.fulfillment_status})
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="text-sm font-medium ltj-ink mt-1.5">
                                                        {ex.product?.name}
                                                        {ex.target_product && ` → ${ex.target_product.name}`}
                                                    </div>
                                                    {ex.admin_notes && (
                                                        <div className="text-xs ltj-muted mt-1">
                                                            Note: {ex.admin_notes}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="font-mono text-xs text-right">
                                                    {Number(ex.credit_amount) > 0 && (
                                                        <div className="text-emerald-800 font-semibold">
                                                            +${Number(ex.credit_amount).toFixed(2)} Credit
                                                        </div>
                                                    )}
                                                    {Number(ex.price_difference) > 0 && (
                                                        <div className="ltj-gold-ink font-semibold">
                                                            Upgrade: +${Number(ex.price_difference).toFixed(2)}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </GlassCard>
                            </MotionReveal>
                        )}

                        <div className="grid lg:grid-cols-2 gap-8">
                            <MotionReveal>
                                <GlassCard className="p-6 md:p-7 h-full">
                                    <h2 className="font-serif text-2xl ltj-ink mb-5 flex items-center gap-2">
                                        <HeartHandshake className="w-5 h-5 text-emerald-800" /> Humanity Contributions
                                    </h2>
                                    <div className="space-y-3">
                                        {humanityImpacts.map((impact) => (
                                            <div
                                                key={impact.id}
                                                className="rounded-sm ltj-glass-well p-4 flex items-center justify-between gap-4"
                                            >
                                                <div>
                                                    <span className="font-mono text-xs text-emerald-800">
                                                        {impact.contribution_code}
                                                    </span>
                                                    <div className="text-sm font-medium ltj-ink mt-0.5">
                                                        {impact.donated_item_category}
                                                    </div>
                                                    <div className="text-xs ltj-muted">
                                                        {impact.partner_name} · {impact.territory}
                                                    </div>
                                                </div>
                                                <span className="font-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 rounded-sm ltj-badge-emerald">
                                                    {impact.status}
                                                </span>
                                            </div>
                                        ))}
                                        {humanityImpacts.length === 0 && (
                                            <p className="text-sm ltj-muted">No contributions recorded yet.</p>
                                        )}
                                    </div>
                                </GlassCard>
                            </MotionReveal>

                            <MotionReveal delayMs={80}>
                                <GlassCard className="p-6 md:p-7 h-full">
                                    <h2 className="font-serif text-2xl ltj-ink mb-5 flex items-center gap-2">
                                        <Coins className="w-5 h-5 ltj-gold-ink" /> Wallet Activity
                                    </h2>
                                    <div className="space-y-3">
                                        {transactions.map((tx) => (
                                            <div
                                                key={tx.id}
                                                className="rounded-sm ltj-glass-well p-4 flex items-center justify-between gap-4"
                                            >
                                                <div>
                                                    <div className="text-sm font-medium ltj-ink">{tx.reason}</div>
                                                    <div className="font-mono text-[11px] ltj-muted uppercase tracking-wider mt-0.5">
                                                        {tx.wallet_type.replaceAll('_', ' ')}
                                                    </div>
                                                </div>
                                                <span
                                                    className={`font-mono font-semibold text-sm ${
                                                        tx.type === 'credit' ? 'text-emerald-800' : 'text-rose-700'
                                                    }`}
                                                >
                                                    {tx.type === 'credit' ? '+' : '-'}
                                                    {Number(tx.amount).toLocaleString()}
                                                </span>
                                            </div>
                                        ))}
                                        {transactions.length === 0 && (
                                            <p className="text-sm ltj-muted">No wallet transactions yet.</p>
                                        )}
                                    </div>
                                </GlassCard>
                            </MotionReveal>
                        </div>
                    </>
                )}
            </div>

            <GlassModal
                open={Boolean(exchangeTarget)}
                onClose={() => setExchangeTarget(null)}
                badge="Order Item Exchange"
                badgeIcon={Repeat}
                badgeTone="emerald"
                title={exchangeTarget?.item?.product_name}
                subtitle={
                    exchangeTarget
                        ? `Order ${exchangeTarget.order.order_number} · Paid $${Number(
                              exchangeTarget.item.unit_price
                          ).toFixed(2)} USD`
                        : ''
                }
            >
                {exchangeTarget && (
                    <>
                        {(errors?.target_product_id || errors?.exchange_reason || errors?.condition_grade) && (
                            <div className="mt-4 rounded-sm ltj-badge-rose px-4 py-2.5 text-xs">
                                {errors.target_product_id || errors.exchange_reason || errors.condition_grade}
                            </div>
                        )}

                        <form onSubmit={submitOrderExchange} className="mt-5 space-y-4">
                            <div>
                                <label className="block text-xs ltj-muted mb-1.5">Exchange For Product</label>
                                <select
                                    value={exchangeForm.target_product_id}
                                    onChange={(e) =>
                                        setExchangeForm((p) => ({ ...p, target_product_id: e.target.value }))
                                    }
                                    className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-sm"
                                    required
                                >
                                    {exchangeableProducts.map((prod) => (
                                        <option key={prod.id} value={prod.id}>
                                            {prod.sku} — {prod.name} (${Number(prod.base_price).toFixed(2)})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs ltj-muted mb-1.5">Exchange Reason</label>
                                    <select
                                        value={exchangeForm.exchange_reason}
                                        onChange={(e) =>
                                            setExchangeForm((p) => ({ ...p, exchange_reason: e.target.value }))
                                        }
                                        className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-sm"
                                    >
                                        <option value="size_or_fit">Size or Fit</option>
                                        <option value="style_upgrade">Style Change / Upgrade</option>
                                        <option value="color_preference">Color Preference</option>
                                        <option value="damaged_item">Damaged / Defect</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs ltj-muted mb-1.5">Item Condition</label>
                                    <select
                                        value={exchangeForm.condition_grade}
                                        onChange={(e) =>
                                            setExchangeForm((p) => ({ ...p, condition_grade: e.target.value }))
                                        }
                                        className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-sm"
                                    >
                                        <option value="mint">Mint / Unworn</option>
                                        <option value="excellent">Excellent</option>
                                        <option value="good">Good</option>
                                        <option value="needs_repair">Needs Repair</option>
                                    </select>
                                </div>
                            </div>

                            <div className="ltj-glass-well rounded-sm p-3.5 text-xs ltj-muted flex justify-between">
                                <span>Settlement Adjustment</span>
                                <span
                                    className={`font-mono font-semibold ${
                                        orderExchangeDiff < 0 ? 'text-emerald-800' : 'ltj-ink'
                                    }`}
                                >
                                    {orderExchangeDiff > 0
                                        ? `+$${orderExchangeDiff.toFixed(2)} upgrade difference`
                                        : orderExchangeDiff < 0
                                          ? `+$${Math.abs(orderExchangeDiff).toFixed(2)} LTJ 365 Credit refund`
                                          : 'Even exchange ($0.00 difference)'}
                                </span>
                            </div>

                            <textarea
                                rows={2}
                                value={exchangeForm.description}
                                onChange={(e) =>
                                    setExchangeForm((p) => ({ ...p, description: e.target.value }))
                                }
                                placeholder="Size note, replacement instructions, or issue details..."
                                className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-sm"
                            />

                            <GlassButton type="submit" variant="primary" size="lg" className="w-full">
                                Submit Exchange Request
                            </GlassButton>
                        </form>
                    </>
                )}
            </GlassModal>
        </AppLayout>
    );
}
