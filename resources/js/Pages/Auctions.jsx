import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import ProductVisualStage from '@/Components/ui/ProductVisualStage';
import { Clock, Crown, Gavel } from 'lucide-react';

export default function Auctions({ auctions = [] }) {
    const { auth } = usePage().props;
    const [bids, setBids] = useState({});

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
            <Head title="Live Auctions" />

            <div className="max-w-7xl mx-auto px-6 py-16">
                <div className="mb-12">
                    <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-[#C8A96E] flex items-center gap-2">
                        <Crown className="w-3.5 h-3.5" /> Commercial Engine
                    </span>
                    <h1 className="mt-2 font-serif text-4xl md:text-5xl text-[#F6F2EB]">LTJ Archive Auctions</h1>
                    <p className="mt-2 text-sm text-white/60 max-w-xl">
                        Bid on serialized PRESTIGE couture pieces and one-of-one runway archives stored inside the LTJ Vault.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-7">
                    {auctions.map((auction) => {
                        const current = Math.max(Number(auction.starting_bid), Number(auction.current_bid));
                        return (
                            <GlassCard key={auction.id} variant="prestige" tilt interactive className="p-7 md:p-8 flex flex-col justify-between gap-6">
                                <div className="space-y-5">
                                    <div className="flex items-center justify-between">
                                        <span className="font-mono text-[10px] uppercase tracking-[0.2em] px-3 py-1 rounded-full bg-[#C8A96E]/20 border border-[#C8A96E]/40 text-[#DFC38D]">
                                            {auction.status}
                                        </span>
                                        <span className="font-mono text-xs text-white/60 flex items-center gap-1.5">
                                            <Clock className="w-3.5 h-3.5 text-[#C8A96E]" />
                                            Ends {auction.ends_at ? new Date(auction.ends_at).toLocaleDateString() : 'TBD'}
                                        </span>
                                    </div>

                                    {auction.product && (
                                        <ProductVisualStage
                                            product={auction.product}
                                            heightClass="h-44"
                                            badge="Archive Lot"
                                        />
                                    )}

                                    <div>
                                        <h2 className="font-serif text-2xl md:text-3xl text-[#F6F2EB]">{auction.title}</h2>
                                        <p className="font-mono text-xs text-white/50 mt-1">
                                            {auction.product?.sku} · {auction.product?.name}
                                        </p>
                                    </div>

                                    <div className="p-4 rounded-xl ltj-glass-well flex items-center justify-between">
                                        <div>
                                            <div className="font-mono text-[10px] uppercase tracking-wider text-white/45">
                                                Current Bid
                                            </div>
                                            <div className="font-serif text-3xl text-[#DFC38D] tabular-nums">
                                                ${current.toLocaleString()}
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="font-mono text-[10px] uppercase tracking-wider text-white/45">
                                                Starting
                                            </div>
                                            <div className="font-mono text-sm text-white/80">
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
                                            className="flex-1 rounded-xl ltj-input-glass px-4 py-2.5 text-sm font-mono"
                                        />
                                        <GlassButton type="button" variant="gold" onClick={() => placeBid(auction)}>
                                            <Gavel className="w-4 h-4" /> Place Bid
                                        </GlassButton>
                                    </div>
                                )}
                            </GlassCard>
                        );
                    })}
                </div>
            </div>
        </AppLayout>
    );
}
