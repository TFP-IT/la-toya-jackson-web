import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import GarmentShowcase3DModal from '@/Components/3d/GarmentShowcase3DModal';
import AnimatedCounter from '@/Components/ui/AnimatedCounter';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import MotionReveal from '@/Components/ui/MotionReveal';
import ProductVisualStage from '@/Components/ui/ProductVisualStage';
import { Box, Clock, Gavel } from 'lucide-react';

export default function Auctions({ auctions = [] }) {
    const { auth } = usePage().props;
    const [bids, setBids] = useState({});
    const [showcaseLot, setShowcaseLot] = useState(null);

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

            <div className="max-w-7xl mx-auto px-6 py-16">
                <div className="mb-12 border-b border-[#383115]/15 pb-6">
                    <span className="text-[11px] uppercase tracking-[0.2em] ltj-gold-ink font-medium">
                        Private Archive
                    </span>
                    <h1 className="mt-1.5 font-serif text-4xl md:text-5xl font-normal ltj-ink">Archive Auctions</h1>
                    <p className="mt-2 text-sm ltj-muted max-w-xl">
                        Place bids on numbered couture pieces and one-of-one archival runway garments.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-7">
                    {auctions.map((auction, idx) => {
                        const current = Math.max(Number(auction.starting_bid), Number(auction.current_bid));
                        return (
                            <MotionReveal key={auction.id} delayMs={Math.min(idx * 80, 320)} className="h-full">
                                <GlassCard
                                    variant="prestige"
                                    tilt
                                    interactive
                                    className="p-7 md:p-8 h-full flex flex-col justify-between gap-6"
                                >
                                    <div className="space-y-5">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-mono text-[10px] uppercase tracking-[0.18em] px-2.5 py-1 rounded-sm bg-[#383115] text-[#FAF5E4] font-semibold">
                                                {auction.status}
                                            </span>
                                            <div className="flex items-center gap-3">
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
                                                    className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider ltj-ink border border-[#383115]/20 bg-white/80 hover:border-[#383115] px-2.5 py-1 rounded-sm transition cursor-pointer"
                                                >
                                                    <Box className="w-3 h-3" /> 360° / 3D
                                                </button>
                                                <span className="font-mono text-xs ltj-muted flex items-center gap-1.5">
                                                    <Clock className="w-3.5 h-3.5 ltj-gold-ink" />
                                                    Ends {auction.ends_at ? new Date(auction.ends_at).toLocaleDateString() : 'TBD'}
                                                </span>
                                            </div>
                                        </div>

                                        {auction.product && (
                                            <ProductVisualStage
                                                product={auction.product}
                                                heightClass="h-72"
                                                badge="Archive Lot"
                                            />
                                        )}

                                        <div>
                                            <h2 className="font-serif text-2xl md:text-3xl ltj-ink">
                                                {auction.title}
                                            </h2>
                                            <p className="font-mono text-xs ltj-muted mt-1">
                                                {auction.product?.sku} · {auction.product?.name}
                                            </p>
                                        </div>

                                        <div className="p-4 rounded-sm ltj-glass-well flex items-center justify-between">
                                            <div>
                                                <div className="font-mono text-[10px] uppercase tracking-wider ltj-muted">
                                                    Current Bid
                                                </div>
                                                <div className="font-serif text-3xl ltj-ink">
                                                    <AnimatedCounter value={current} prefix="$" />
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="font-mono text-[10px] uppercase tracking-wider ltj-muted">
                                                    Starting
                                                </div>
                                                <div className="font-mono text-sm ltj-ink">
                                                    ${Number(auction.starting_bid).toLocaleString()}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {auction.status === 'active' && (
                                        <div className="flex flex-col sm:flex-row gap-3 pt-2">
                                            <input
                                                type="number"
                                                min={current + 1}
                                                placeholder={`$${current + 10}`}
                                                value={bids[auction.id] || ''}
                                                onChange={(e) => setBids((p) => ({ ...p, [auction.id]: e.target.value }))}
                                                className="flex-1 rounded-sm ltj-input-glass px-4 py-2.5 text-sm font-mono"
                                            />
                                            <GlassButton type="button" variant="primary" onClick={() => placeBid(auction)}>
                                                <Gavel className="w-4 h-4" /> Place Bid
                                            </GlassButton>
                                        </div>
                                    )}
                                </GlassCard>
                            </MotionReveal>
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
