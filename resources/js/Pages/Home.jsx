import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import EditorialProductCard from '@/Components/home/EditorialProductCard';
import ColourStack from '@/Components/home/ColourStack';
import PortalPhoto from '@/Components/home/PortalPhoto';
import Marquee from '@/Components/fx/Marquee';
import SatinCanvas from '@/Components/fx/SatinCanvas';
import SatinRibbon from '@/Components/fx/SatinRibbon';
import StageShow, { canStageShow } from '@/Components/show/StageShow';
import ProductRack from '@/Components/home/ProductRack';
import AddButton from '@/Components/shop/AddButton';
import RunwayStoryModal from '@/Components/shop/RunwayStoryModal';
import EditorialSectionHeader from '@/Components/ui/EditorialSectionHeader';
import AppLayout from '@/Layouts/AppLayout';
import { formatCurrency } from '@/lib/formatCurrency';
import { useQuickAdd } from '@/lib/useQuickAdd';
import blazerUrl from '../../images/blazer-cutout.webp';
import pinkSatinUrl from '../../images/la-toya-pink-satin.webp';
import starUrl from '../../images/la-toya-showtime.webp';

const photoOf = (product) => product?.gallery_urls?.[0] || product?.thumbnail_url || product?.image_url || null;

/** Real launch dates only: no date means nothing is shown. */
function DropClock({ launchDate }) {
    const target = launchDate ? new Date(launchDate).getTime() : NaN;
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 1000);
        return () => window.clearInterval(timer);
    }, []);

    if (Number.isNaN(target)) {
        return null;
    }
    if (target <= now) {
        return <p className="text-lg font-semibold">Out now</p>;
    }

    const left = Math.floor((target - now) / 1000);
    const parts = [
        [Math.floor(left / 86400), 'days'],
        [Math.floor((left % 86400) / 3600), 'hours'],
        [Math.floor((left % 3600) / 60), 'min'],
        [left % 60, 'sec'],
    ];
    return (
        <dl className="flex gap-2">
            {parts.map(([value, label]) => (
                <div key={label} className="w-18 py-2.5 rounded-2xl bg-white text-center flex flex-col-reverse">
                    <dt className="text-sm">{label}</dt>
                    <dd className="text-2xl font-semibold tabular-nums">{String(value).padStart(2, '0')}</dd>
                </div>
            ))}
        </dl>
    );
}

function LotRow({ href, photo, title, detail, price }) {
    return (
        <li>
            <Link href={href} className="group flex items-center gap-4 p-2 -mx-2 rounded-2xl hover:bg-white/50">
                <span className="w-18 h-22 shrink-0 overflow-hidden rounded-xl bg-fog">
                    {photo && <img src={photo} alt="" loading="lazy" className="w-full h-full object-cover" />}
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block text-base font-medium leading-snug line-clamp-2">{title}</span>
                    <span className="block text-sm text-muted mt-0.5">{detail}</span>
                </span>
                <span className="text-base font-semibold tabular-nums shrink-0">{price}</span>
            </Link>
        </li>
    );
}

export default function Home({
    every45Drop,
    categories = [],
    featuredFast = [],
    featuredPrestige = [],
    offerDeck = [],
    runwayLooks = [],
    topDesigns = [],
    liveAuctions = [],
    featuredExchanges = [],
    metrics = {},
}) {
    const { auth, currency, wishlistProductIds = [] } = usePage().props;
    const quickAdd = useQuickAdd();
    const [staged, setStaged] = useState(canStageShow);
    const [storyIndex, setStoryIndex] = useState(null);

    const rackProducts = [...featuredPrestige, ...featuredFast]
        .filter((product, index, all) => photoOf(product) && all.findIndex((other) => other.id === product.id) === index)
        .slice(0, 9);
    const looks = runwayLooks
        .map((look, index) => ({ ...look, index }))
        .filter((look) => look.media_url && !look.media_url.startsWith('look://') && look.media_type !== 'video');

    const toggleWishlist = (_e, productId) => {
        if (!auth?.user) {
            router.visit('/login');
            return;
        }
        router.post(`/wishlist/${productId}/toggle`, {}, { preserveScroll: true });
    };

    const redeemOffer = (offer) => {
        if (offer.coupon_id) {
            router.post('/cart/coupon', { coupon_id: offer.coupon_id }, { preserveScroll: true });
            return;
        }
        router.visit(offer.href || '/shop');
    };

    const primary = 'ltj-btn-bronze inline-flex items-center gap-2 px-6 h-13 text-base font-medium';
    const quiet = 'ltj-btn-glass inline-flex items-center gap-2 px-6 h-13 text-base font-medium';

    // Pictures come from what is live in the shop, with the house blazer as a stand-in.
    const pool = [
        ...new Set([...topDesigns.map((design) => photoOf(design.base_product)), ...rackProducts.map(photoOf)].filter(Boolean)),
    ];
    const picture = (index) => pool[index % Math.max(1, pool.length)] || blazerUrl;
    const journey = [
        {
            title: 'You design it',
            text: 'Pick one of our patterns in the studio, choose the patches, zips and colour, and give it a name.',
            photo: picture(0),
            action: <Link href="/studio" className={primary}>Open the studio</Link>,
        },
        {
            title: 'Members vote',
            text: 'Every design goes to the community. The favourites get made.',
            photo: picture(1),
            extra: topDesigns.length > 0 && (
                <ol className="max-w-md divide-y divide-ink/25 border-y border-ink/25">
                    {topDesigns.map((design) => (
                        <li key={design.id} className="py-3 flex items-baseline justify-between gap-4 text-base">
                            <span>
                                <span className="font-medium">{design.title}</span>{' '}
                                <span>by {design.user?.name || 'a member'}</span>
                            </span>
                            <span className="tabular-nums shrink-0">{Number(design.votes_count || 0).toLocaleString()} votes</span>
                        </li>
                    ))}
                </ol>
            ),
            action: <Link href="/creators" className={primary}>Vote on designs</Link>,
        },
        {
            title: 'The winners drop',
            text: every45Drop ? `Small batches, a new drop every 45 days. Next: ${every45Drop.name}.` : 'Small batches, a new drop every 45 days.',
            photo: picture(2),
            extra: every45Drop && <DropClock launchDate={every45Drop.launch_date} />,
            action: (
                <Link href={auth?.user ? '/shop?tier=fast' : '/register'} className={primary}>
                    {auth?.user ? 'See the drop' : 'Get early access'}
                </Link>
            ),
        },
        {
            title: 'Someone else gets a garment too',
            text: `${
                metrics.humanityImpacts > 0
                    ? `${metrics.humanityImpacts.toLocaleString()} ${metrics.humanityImpacts === 1 ? 'garment' : 'garments'} funded so far. `
                    : ''
            }Every qualifying order pays for one essential garment, logged in a public ledger.`,
            photo: picture(3),
            action: <Link href="/humanity-wall" className={primary}>Read the ledger</Link>,
        },
    ];

    return (
        <AppLayout>
            <Head title="Dress like it’s showtime" />

            {staged ? (
                <StageShow
                    products={rackProducts.map((product) => ({ ...product, photo: photoOf(product), price: product.final_price ?? product.base_price }))}
                    steps={journey}
                    quickAdd={quickAdd}
                    nextId="shop-now"
                    onFail={() => setStaged(false)}
                />
            ) : (
                <section className="px-2 sm:px-4">
                    <div className="relative isolate overflow-hidden rounded-[2.25rem] text-ink grid lg:grid-cols-[1.35fr_1fr] gap-x-6">
                        <SatinCanvas a="#FF4F93" b="#FF9AC2" shine={0.55} className="-z-20" />
                        <SatinRibbon text="La Toya Jackson ✦" className="absolute -z-10 inset-x-0 bottom-0 w-full h-[34rem] lg:h-full" />
                        <div className="flex flex-col justify-between gap-16 p-6 sm:p-10">
                            <h1 className="font-serif text-[clamp(3.9rem,min(11.6vw,17svh),12rem)] !leading-[0.8]">
                                Dress like
                                <br />
                                it’s
                                <br />
                                showtime
                            </h1>
                            <div className="flex flex-col items-start gap-5">
                                <p className="text-lg sm:text-xl font-medium max-w-[30ch]">
                                    New pieces every 45 days, designed with our members and made in small batches.
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    <Link href="/shop" className={primary}>
                                        Shop the drop <ArrowRight className="w-4 h-4" />
                                    </Link>
                                    <Link href="/studio" className={quiet}>Design your own</Link>
                                </div>
                            </div>
                        </div>
                        <img src={starUrl} alt="La Toya Jackson in a silver coat and black boots, pointing up" className="mx-auto pt-8 h-[40rem] w-auto" />
                    </div>
                </section>
            )}

            {categories.length > 0 && (
                <Marquee words={categories.map((category) => category.name)} className="my-8 sm:my-12 py-5 bg-[#FFC629] -rotate-2 scale-x-105" />
            )}

            {!staged && rackProducts.length > 0 && (
                <section className="px-2 sm:px-4 mt-12 sm:mt-16">
                    <ProductRack products={rackProducts} quickAdd={quickAdd} title="Spin the rack" />
                </section>
            )}

            <div id="shop-now" className="scroll-mt-24" />
            {categories.length > 0 && (
                <section className="ltj-page mt-16 sm:mt-24">
                    <EditorialSectionHeader title="Shop by category" href="/shop" actionLabel="See everything" />
                    <ul className="ltj-scroll-x mt-6 gap-3 sm:gap-4 -mx-4 px-4 sm:mx-0 sm:px-0">
                        {categories.map((category) => (
                            <li key={category.id} className="w-36 sm:w-auto sm:flex-1 sm:min-w-36 shrink-0">
                                <Link href={`/shop?category=${encodeURIComponent(category.slug)}`} className="group block">
                                    <span className="ltj-tile block aspect-square overflow-hidden bg-white">
                                        {category.thumbnail_url && (
                                            <img
                                                src={category.thumbnail_url}
                                                alt=""
                                                loading="lazy"
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                        )}
                                    </span>
                                    <span className="mt-2.5 block text-base font-medium">{category.name}</span>
                                    <span className="block text-sm text-muted">
                                        {category.count} {Number(category.count) === 1 ? 'piece' : 'pieces'}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {featuredFast.length > 0 && (
                <section className="ltj-page mt-16 sm:mt-24">
                    <EditorialSectionHeader title="In the shop now" href="/shop?tier=fast" actionLabel="All ready-to-wear" />
                    <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-x-3 sm:gap-x-5 gap-y-9">
                        {featuredFast.slice(0, 8).map((product) => (
                            <EditorialProductCard
                                key={product.id}
                                product={product}
                                isWishlisted={wishlistProductIds.includes(product.id)}
                                onToggleWishlist={toggleWishlist}
                                actionSlot={<AddButton product={product} quickAdd={quickAdd} />}
                            />
                        ))}
                    </div>
                </section>
            )}

            <div className="mt-20 sm:mt-28">
                <PortalPhoto
                    src={pinkSatinUrl}
                    alt="La Toya Jackson in a hot pink satin shirt and gold aviators"
                    before="Never dress"
                    after="quietly"
                >
                    <p className="font-serif text-2xl sm:text-3xl">Pink satin. Gold aviators.</p>
                    <p className="mt-2 text-base sm:text-lg text-muted">Find the pieces that do the talking for you.</p>
                    <Link href="/shop?tier=prestige" className={`${primary} mt-5`}>See the Prestige pieces</Link>
                </PortalPhoto>
            </div>

            {!staged && (
                <section className="px-2 sm:px-4 mt-20 sm:mt-28">
                    <h2 className="px-2 sm:px-6 mb-8 sm:mb-12 font-serif text-[clamp(2.8rem,8vw,8rem)] !leading-[0.86] max-w-[12ch]">From your idea to your wardrobe</h2>
                    <ColourStack steps={journey} />
                </section>
            )}

            {looks.length > 0 && (
                <section className="ltj-page mt-16 sm:mt-24">
                    <EditorialSectionHeader title="On the runway" />
                    <div className={`mt-6 grid gap-3 sm:gap-5 ${looks.length > 1 ? 'sm:grid-cols-2 lg:grid-cols-3' : ''}`}>
                        {looks.slice(0, 3).map((look) => (
                            <button
                                key={look.id}
                                type="button"
                                onClick={() => setStoryIndex(look.index)}
                                className="group self-start text-left cursor-pointer"
                            >
                                <span className="relative block aspect-[4/5] ltj-tile overflow-hidden bg-white">
                                    <img src={look.media_url} alt="" loading="lazy" className="w-full h-full object-cover" />
                                    <span className="absolute bottom-4 right-4 w-12 h-12 rounded-full bg-white flex items-center justify-center">
                                        <Play className="w-5 h-5 fill-current" aria-hidden="true" />
                                    </span>
                                </span>
                                <span className="mt-3.5 block text-lg font-medium group-hover:underline underline-offset-4">{look.title}</span>
                                <span className="block text-base text-muted">{look.subtitle}</span>
                            </button>
                        ))}
                    </div>
                </section>
            )}

            {(liveAuctions.length > 0 || featuredExchanges.length > 0) && (
                <section className="ltj-page mt-16 sm:mt-24 grid lg:grid-cols-2 gap-5">
                    {liveAuctions.length > 0 && (
                        <div className="rounded-[2.25rem] bg-[#FF9A4D] [--ltj-muted:#1A0912] [--color-muted:#1A0912] [--color-cobalt:#1A0912] p-5 sm:p-8 flex flex-col">
                            <EditorialSectionHeader title="Live auctions" href="/auctions" actionLabel="Place a bid" />
                            <ul className="mt-5 space-y-2">
                                {liveAuctions.slice(0, 3).map((auction) => (
                                    <LotRow
                                        key={auction.id}
                                        href="/auctions"
                                        photo={auction.product?.thumbnail_url || auction.product?.image_url}
                                        title={auction.title}
                                        detail={`${auction.bids_count || 0} bids${
                                            auction.ends_at
                                                ? `, closes ${new Date(auction.ends_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
                                                : ''
                                        }`}
                                        price={formatCurrency(auction.current_bid || auction.starting_bid, currency)}
                                    />
                                ))}
                            </ul>
                        </div>
                    )}
                    {featuredExchanges.length > 0 && (
                        <div className="rounded-[2.25rem] bg-[#5FDDD8] [--color-muted:#1A0912] [--color-cobalt:#1A0912] p-5 sm:p-8 flex flex-col">
                            <EditorialSectionHeader title="Pre-owned" href="/exchange" actionLabel="Swap or resell" />
                            <ul className="mt-5 space-y-2">
                                {featuredExchanges.slice(0, 3).map((listing) => {
                                    const price = Number(listing.asking_price || listing.credit_amount || 0);
                                    return (
                                        <LotRow
                                            key={listing.id}
                                            href="/exchange"
                                            photo={listing.product?.thumbnail_url || listing.product?.image_url}
                                            title={listing.product?.name || 'Archived piece'}
                                            detail={`${listing.condition_grade || 'good'} condition`.replace(/^./, (c) => c.toUpperCase())}
                                            price={price > 0 ? formatCurrency(price, currency) : 'Swap'}
                                        />
                                    );
                                })}
                            </ul>
                        </div>
                    )}
                </section>
            )}

            {offerDeck.length > 0 && (
                <section className="ltj-page mt-16 sm:mt-24">
                    <EditorialSectionHeader title="Offers you can use today" />
                    <ul className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                        {offerDeck.map((offer, index) => (
                            <li
                                key={offer.id}
                                className="rounded-[2.25rem] p-6 sm:min-h-64 flex flex-col [--color-muted:#1A0912] odd:lg:-rotate-2 even:lg:rotate-1 hover:rotate-0 transition-transform duration-300"
                                style={{ backgroundColor: ['#FFC629', '#FF7DB0', '#7FE5AF', '#9DB4FF'][index % 4] }}
                            >
                                <h3 className="font-serif text-2xl">{offer.title}</h3>
                                <p className="mt-2 mb-6 text-base text-muted">{offer.subtitle}</p>
                                <button type="button" onClick={() => redeemOffer(offer)} className={`${primary} mt-auto self-start cursor-pointer`}>
                                    {offer.coupon_id ? `Use ${offer.code}` : 'See the ledger'}
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            <RunwayStoryModal looks={runwayLooks} activeIndex={storyIndex} onClose={() => setStoryIndex(null)} />
        </AppLayout>
    );
}
