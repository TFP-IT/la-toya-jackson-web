import { Head, router, usePage } from '@inertiajs/react';
import { Clock, Gavel } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import ProductViewsModal from '@/Components/shop/ProductViewsModal';
import EditorialProductCard from '@/Components/home/EditorialProductCard';
import { AnimatedCounter, EditorialPageHeader } from '@/Components/ui';
import { formatCurrency } from '@/lib/formatCurrency';

export default function Auctions({ auctions = [] }) {
    const { auth, currency } = usePage().props;
    const rate = currency?.rate || 1;
    const symbol = currency?.symbol || '$';
    const [bids, setBids] = useState({});
    const [showcaseLot, setShowcaseLot] = useState(null);

    const fmt = (val) => formatCurrency(val, currency);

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
            <Head title="Archive auctions" />

            <div className="ltj-page py-4">
                <EditorialPageHeader
                    eyebrow="Private Archive"
                    title="Archive auctions"
                    subtitle="Place bids on numbered couture pieces and one-of-one archival runway garments."
                    actions={
                        <span className="font-semibold tabular-nums">
                            {auctions.length} {auctions.length === 1 ? 'lot' : 'lots'}
                        </span>
                    }
                />

                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-10">
                    {auctions.map((auction) => {
                        const current = Math.max(Number(auction.starting_bid), Number(auction.current_bid));
                        const endsLabel = auction.ends_at
                            ? new Date(auction.ends_at).toLocaleDateString(undefined, {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                              })
                            : 'TBD';

                        return (
                            <EditorialProductCard
                                key={auction.id}
                                product={auction.product}
                                title={auction.title}
                                rating={null}
                                topLeftBadge={auction.status}
                                topRightSlot={
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowcaseLot({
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
                                        className="inline-flex items-center gap-1.5 px-3 min-h-11 bg-white text-ink text-sm hover:bg-white transition cursor-pointer"
                                    >
                                        All photos
                                    </button>
                                }
                                description={`${auction.product?.name || 'Archive Piece'} · Ends ${endsLabel}`}
                                priceLabel={
                                    <span>
                                        <AnimatedCounter value={Math.round(current * rate)} prefix={symbol} />
                                    </span>
                                }
                                subPriceLabel={`Starting ${fmt(auction.starting_bid)}`}
                                actionSlot={
                                    <span className="inline-flex items-center gap-1.5 text-base">
                                        <Clock className="w-3 h-3" /> Live
                                    </span>
                                }
                                footerSlot={
                                    auction.status === 'active' && (
                                        <div className="flex flex-col sm:flex-row gap-2.5">
                                            <input
                                                type="number"
                                                min={current + 1}
                                                placeholder={`Min $${current + 10} USD`}
                                                value={bids[auction.id] || ''}
                                                onChange={(e) =>
                                                    setBids((p) => ({ ...p, [auction.id]: e.target.value }))
                                                }
                                                className="w-full sm:flex-1 shrink-0 sm:shrink rounded-sm ltj-input-glass px-4 h-12 text-base"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => placeBid(auction)}
                                                className="inline-flex items-center justify-center gap-2 px-6 h-12 rounded-full bg-cobalt text-white text-base font-medium hover:bg-cobalt-deep transition cursor-pointer whitespace-nowrap"
                                            >
                                                <Gavel className="w-3.5 h-3.5" /> Place Bid
                                            </button>
                                        </div>
                                    )
                                }
                            />
                        );
                    })}
                </div>
            </div>

            <ProductViewsModal
                open={Boolean(showcaseLot)}
                onClose={() => setShowcaseLot(null)}
                item={showcaseLot}
            />
        </AppLayout>
    );
}
