import { Head, Link, router, usePage } from '@inertiajs/react';
import { Box, Clock, Gavel } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import GarmentShowcase3DModal from '@/Components/3d/GarmentShowcase3DModal';
import AnimatedCounter from '@/Components/ui/AnimatedCounter';

export default function Auctions({ auctions = [] }) {
    const { auth, currency } = usePage().props;
    const rate = currency?.rate || 1;
    const symbol = currency?.symbol || '$';
    const [bids, setBids] = useState({});
    const [showcaseLot, setShowcaseLot] = useState(null);

    const fmt = (val) =>
        `${symbol}${(Number(val || 0) * rate).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;

    const placeBid = (auction) => {
        if (!auth?.user) {
            router.visit('/login');
            return;
        }
        const minBid = Math.max(Number(auction.starting_bid), Number(auction.current_bid)) + 10;
        const bidAmount = Number(bids[auction.id] || minBid);
        router.post(`/auctions/${auction.id}/bid`, { bid_amount: bidAmount }, { preserveScroll: true });
    };

    return (
        <AppLayout>
            <Head title="Archive Auctions" />

            <div className="max-w-7xl mx-auto px-6 py-12 md:py-16">
                {/* Editorial Header */}
                <div className="border-b border-[#383115]/15 pb-6 mb-12 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <span className="text-[11px] uppercase tracking-[0.2em] ltj-gold-ink font-medium">
                            Private Archive
                        </span>
                        <h1 className="mt-1.5 font-serif text-4xl md:text-5xl font-normal ltj-ink">
                            Archive Auctions
                        </h1>
                        <p className="mt-2 text-sm ltj-muted max-w-xl">
                            Place bids on numbered couture pieces and one-of-one archival runway garments.
                        </p>
                    </div>
                    <span className="text-xs ltj-muted tabular-nums">
                        {auctions.length} {auctions.length === 1 ? 'lot' : 'lots'}
                    </span>
                </div>

                {/* Unboxed Editorial Lot Grid */}
                <div className="grid md:grid-cols-2 gap-x-10 gap-y-14">
                    {auctions.map((auction) => {
                        const current = Math.max(Number(auction.starting_bid), Number(auction.current_bid));
                        const gallery = Array.isArray(auction.product?.gallery_urls)
                            ? auction.product.gallery_urls
                            : [];
                        const primaryImg = gallery[0] || auction.product?.thumbnail_url || auction.product?.image_url || null;
                        const alternateImg = gallery.length > 1 ? gallery[1] : null;
                        const endsLabel = auction.ends_at
                            ? new Date(auction.ends_at).toLocaleDateString(undefined, {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                              })
                            : 'TBD';

                        return (
                            <article key={auction.id} className="group flex flex-col h-full">
                                {/* Clean 4:5 Studio Image Stage with Hover 2nd Angle */}
                                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm bg-[#EFE6DC]">
                                    {auction.product?.slug ? (
                                        <Link href={`/products/${auction.product.slug}`} className="block w-full h-full">
                                            {primaryImg && (
                                                <>
                                                    <img
                                                        src={primaryImg}
                                                        alt={auction.title}
                                                        loading="lazy"
                                                        className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-500 ${
                                                            alternateImg
                                                                ? 'group-hover:opacity-0'
                                                                : 'group-hover:scale-[1.03]'
                                                        }`}
                                                    />
                                                    {alternateImg && (
                                                        <img
                                                            src={alternateImg}
                                                            alt={`${auction.title} alternate view`}
                                                            loading="lazy"
                                                            className="absolute inset-0 w-full h-full object-cover object-center opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                                                        />
                                                    )}
                                                </>
                                            )}
                                        </Link>
                                    ) : (
                                        primaryImg && (
                                            <img
                                                src={primaryImg}
                                                alt={auction.title}
                                                loading="lazy"
                                                className="w-full h-full object-cover object-center"
                                            />
                                        )
                                    )}

                                    {/* Subtle Status Tag */}
                                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-sm bg-[#383115]/88 text-[#F6E3A6] text-[10px] font-mono uppercase tracking-[0.16em]">
                                        {auction.status}
                                    </span>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowcaseLot({
                                                badge: '360° / 3D Archive Inspect',
                                                title: auction.title,
                                                subtitle: `${auction.product?.sku || ''} · ${auction.product?.name || 'Archive Piece'}`,
                                                tier: 'prestige',
                                                product: auction.product,
                                                specs: [
                                                    ['Current Bid', `$${current.toLocaleString()} USD`],
                                                    ['Starting Bid', `$${Number(auction.starting_bid).toLocaleString()} USD`],
                                                    ['Status', String(auction.status).toUpperCase()],
                                                    ['Provenance', 'One-of-One NFC Registry'],
                                                ],
                                            })
                                        }
                                        className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-white/90 text-[#2C2611] text-[10px] uppercase tracking-[0.14em] hover:bg-white transition cursor-pointer"
                                    >
                                        <Box className="w-3 h-3" /> 360° / 3D
                                    </button>
                                </div>

                                {/* Clean Editorial Details Below Image */}
                                <div className="pt-4 flex-1 flex flex-col justify-between gap-5">
                                    <div>
                                        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-[0.16em]">
                                            <span className="ltj-gold-ink font-medium">
                                                {auction.product?.sku || 'ARCHIVE'}
                                            </span>
                                            <span className="inline-flex items-center gap-1 ltj-muted normal-case tracking-normal text-xs">
                                                <Clock className="w-3.5 h-3.5" /> Ends {endsLabel}
                                            </span>
                                        </div>

                                        <h2 className="font-serif text-2xl ltj-ink mt-1 leading-snug">
                                            {auction.title}
                                        </h2>
                                        {auction.product?.name && (
                                            <p className="text-xs ltj-muted mt-0.5">{auction.product.name}</p>
                                        )}
                                    </div>

                                    <div className="space-y-4 pt-4 border-t border-[#383115]/14">
                                        <div className="flex items-baseline justify-between gap-4">
                                            <div>
                                                <div className="text-[10px] uppercase tracking-[0.16em] ltj-muted">
                                                    Current Bid
                                                </div>
                                                <div className="font-serif text-3xl ltj-ink tabular-nums">
                                                    <AnimatedCounter value={Math.round(current * rate)} prefix={symbol} />
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-[10px] uppercase tracking-[0.16em] ltj-muted">
                                                    Starting
                                                </div>
                                                <div className="text-sm font-medium ltj-ink tabular-nums">
                                                    {fmt(auction.starting_bid)}
                                                </div>
                                            </div>
                                        </div>

                                        {auction.status === 'active' && (
                                            <div className="flex flex-col sm:flex-row gap-2.5">
                                                <input
                                                    type="number"
                                                    min={current + 1}
                                                    placeholder={`Min $${current + 10} USD`}
                                                    value={bids[auction.id] || ''}
                                                    onChange={(e) =>
                                                        setBids((p) => ({ ...p, [auction.id]: e.target.value }))
                                                    }
                                                    className="flex-1 rounded-sm ltj-input-glass px-4 py-2.5 text-sm font-mono"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => placeBid(auction)}
                                                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-sm bg-[#383115] text-[#FAF5E4] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#4F451D] transition cursor-pointer whitespace-nowrap"
                                                >
                                                    <Gavel className="w-3.5 h-3.5" /> Place Bid
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>

            <GarmentShowcase3DModal
                open={Boolean(showcaseLot)}
                onClose={() => setShowcaseLot(null)}
                item={showcaseLot}
            />
        </AppLayout>
    );
}
