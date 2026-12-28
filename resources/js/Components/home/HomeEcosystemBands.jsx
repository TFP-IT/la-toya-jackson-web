import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import MotionReveal from '@/Components/ui/MotionReveal';

function formatPrice(value, currency) {
    const rate = currency?.rate || 1;
    const symbol = currency?.symbol || '$';
    return `${symbol}${(Number(value || 0) * rate).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

export function CategoryVisualRail({ categories = [] }) {
    if (!categories.length) {
        return null;
    }

    return (
        <section className="max-w-[1440px] mx-auto px-6 py-16">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#383115]/15 pb-3 mb-7">
                <h2 className="font-serif text-2xl sm:text-3xl ltj-ink">Departments</h2>
                <Link
                    href="/shop"
                    className="text-xs ltj-muted hover:ltj-ink inline-flex items-center gap-1 transition"
                >
                    View all <ArrowRight className="w-3.5 h-3.5" />
                </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
                {categories.map((cat) => (
                    <Link
                        key={cat.id}
                        href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                        className="group block"
                    >
                        <div className="aspect-[4/5] w-full overflow-hidden rounded-sm bg-[#EFE6DC]">
                            {cat.thumbnail_url ? (
                                <img
                                    src={cat.thumbnail_url}
                                    alt={cat.name}
                                    loading="lazy"
                                    className="w-full h-full object-cover object-center group-hover:scale-[1.04] transition-transform duration-500"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center font-serif text-lg ltj-muted">
                                    {cat.name.slice(0, 2)}
                                </div>
                            )}
                        </div>
                        <div className="mt-2.5 flex items-baseline justify-between gap-2">
                            <span className="text-sm ltj-ink group-hover:underline underline-offset-4 truncate">
                                {cat.name}
                            </span>
                            <span className="text-[11px] ltj-muted tabular-nums shrink-0">{cat.count}</span>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    );
}

export function CreatorVotingBand({ designs = [], totalVotes = 0 }) {
    if (!designs.length) {
        return null;
    }

    return (
        <section className="max-w-[1440px] mx-auto px-6 py-16">
            <MotionReveal className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#383115]/15 pb-3 mb-8">
                <div>
                    <h2 className="font-serif text-3xl ltj-ink">Community Submissions</h2>
                    <p className="text-xs ltj-muted mt-1">
                        {totalVotes.toLocaleString()} member votes cast toward the next 45-day production run.
                    </p>
                </div>
                <div className="flex items-center gap-5 text-xs">
                    <Link href="/studio" className="ltj-muted hover:ltj-ink transition">
                        Submit a concept
                    </Link>
                    <Link
                        href="/creators"
                        className="ltj-ink font-medium underline underline-offset-4 inline-flex items-center gap-1"
                    >
                        Vote now <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                </div>
            </MotionReveal>

            <div className="grid md:grid-cols-3 gap-x-8 gap-y-8">
                {designs.map((design, idx) => {
                    const img = design.base_product?.thumbnail_url || design.base_product?.image_url || null;
                    const votes = Number(design.votes_count || 0);

                    return (
                        <MotionReveal key={design.id} delayMs={idx * 60}>
                            <Link href="/creators" className="group flex items-start gap-4 pb-6 border-b border-[#383115]/12 h-full">
                                <div className="w-24 aspect-[4/5] shrink-0 overflow-hidden rounded-sm bg-[#EFE6DC]">
                                    {img && (
                                        <img
                                            src={img}
                                            alt={design.title}
                                            loading="lazy"
                                            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                                        />
                                    )}
                                </div>
                                <div className="min-w-0 flex-1 flex flex-col justify-between self-stretch py-0.5">
                                    <div>
                                        <div className="text-[11px] ltj-muted uppercase tracking-[0.12em]">
                                            {design.status}
                                        </div>
                                        <h3 className="font-serif text-xl ltj-ink group-hover:underline underline-offset-4 mt-1 leading-snug">
                                            {design.title}
                                        </h3>
                                        <div className="text-xs ltj-muted mt-1">
                                            by {design.user?.name || 'LTJ Member'}
                                        </div>
                                    </div>
                                    <div className="text-xs ltj-ink font-medium tabular-nums pt-3">
                                        {votes.toLocaleString()} votes
                                    </div>
                                </div>
                            </Link>
                        </MotionReveal>
                    );
                })}
            </div>
        </section>
    );
}

export function LiveAuctionsBand({ auctions = [] }) {
    const { currency } = usePage().props;
    if (!auctions.length) {
        return null;
    }

    return (
        <section className="border-y border-[#383115]/12 bg-white/30">
            <div className="max-w-[1440px] mx-auto px-6 py-16">
                <MotionReveal className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#383115]/15 pb-3 mb-8">
                    <h2 className="font-serif text-3xl ltj-ink">Archive Auctions</h2>
                    <Link
                        href="/auctions"
                        className="text-xs ltj-ink font-medium underline underline-offset-4 inline-flex items-center gap-1"
                    >
                        Enter auction house <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                </MotionReveal>

                <div className="grid md:grid-cols-3 gap-8">
                    {auctions.map((auction, idx) => {
                        const img = auction.product?.thumbnail_url || auction.product?.image_url || null;
                        const currentBid = Number(auction.current_bid || auction.starting_bid || 0);
                        const endsLabel = auction.ends_at
                            ? new Date(auction.ends_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
                            : 'Live';

                        return (
                            <MotionReveal key={auction.id} delayMs={idx * 60}>
                                <Link href="/auctions" className="group block">
                                    <div className="aspect-[4/3] w-full overflow-hidden rounded-sm bg-[#EFE6DC]">
                                        {img && (
                                            <img
                                                src={img}
                                                alt={auction.title}
                                                loading="lazy"
                                                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                                            />
                                        )}
                                    </div>
                                    <div className="pt-3 flex items-start justify-between gap-4">
                                        <div className="min-w-0">
                                            <h3 className="font-serif text-lg ltj-ink group-hover:underline underline-offset-4 truncate">
                                                {auction.title}
                                            </h3>
                                            <div className="text-xs ltj-muted mt-0.5 tabular-nums">
                                                {auction.bids_count || 0} bids · Closes {endsLabel}
                                            </div>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <div className="text-sm font-medium ltj-ink tabular-nums">
                                                {formatPrice(currentBid, currency)}
                                            </div>
                                            <div className="text-[11px] ltj-muted">Current bid</div>
                                        </div>
                                    </div>
                                </Link>
                            </MotionReveal>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

export function ExchangePreviewBand({ listings = [] }) {
    const { currency } = usePage().props;
    if (!listings.length) {
        return null;
    }

    return (
        <section className="max-w-[1440px] mx-auto px-6 py-16">
            <MotionReveal className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#383115]/15 pb-3 mb-8">
                <div>
                    <h2 className="font-serif text-3xl ltj-ink">Pre-Owned & Exchange</h2>
                    <p className="text-xs ltj-muted mt-1">Authenticated resale, garment swaps, and trade-in credit.</p>
                </div>
                <Link
                    href="/exchange"
                    className="text-xs ltj-ink font-medium underline underline-offset-4 inline-flex items-center gap-1"
                >
                    Browse exchange <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
            </MotionReveal>

            <div className="grid md:grid-cols-3 gap-x-8 gap-y-6">
                {listings.map((item, idx) => {
                    const img = item.product?.thumbnail_url || item.product?.image_url || null;
                    const price = Number(item.asking_price || item.credit_amount || 0);

                    return (
                        <MotionReveal key={item.id} delayMs={idx * 60}>
                            <Link href="/exchange" className="group flex items-center gap-4 pb-5 border-b border-[#383115]/12">
                                <div className="w-20 aspect-[4/5] shrink-0 overflow-hidden rounded-sm bg-[#EFE6DC]">
                                    {img && (
                                        <img
                                            src={img}
                                            alt={item.product?.name || 'Exchange garment'}
                                            loading="lazy"
                                            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                                        />
                                    )}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="text-[11px] ltj-muted capitalize">
                                        {String(item.listing_type || 'resale').replaceAll('_', ' ')} · Grade {item.condition_grade || 'A'}
                                    </div>
                                    <h3 className="font-serif text-lg ltj-ink group-hover:underline underline-offset-4 truncate mt-0.5">
                                        {item.product?.name || 'Archived Piece'}
                                    </h3>
                                    <div className="text-sm font-medium ltj-ink mt-1 tabular-nums">
                                        {price > 0 ? formatPrice(price, currency) : 'Direct swap'}
                                    </div>
                                </div>
                            </Link>
                        </MotionReveal>
                    );
                })}
            </div>
        </section>
    );
}

export function DropAlertBand({ dropName, user }) {
    return (
        <section className="max-w-[1440px] mx-auto px-6 pb-8">
            <MotionReveal>
                <div className="bg-[#383115] text-[#FAF5E4] rounded-sm px-8 py-14 md:px-16 md:py-20 grid md:grid-cols-12 items-center gap-8 border border-[#E7C888]/30">
                    <div className="md:col-span-7">
                        <div className="text-[11px] uppercase tracking-[0.22em] text-[#E7C888]">
                            Every 45 Days
                        </div>
                        <h2 className="mt-2 font-serif text-3xl sm:text-4xl md:text-5xl text-[#FAF5E4] font-normal leading-tight">
                            Early access to {dropName || 'Drop 01'}.
                        </h2>
                        <p className="mt-3 text-sm text-[#D5CCA8] max-w-lg leading-relaxed">
                            Members vote on upcoming capsules, receive seasonal codes, bid on archive lots, and track every order-matched garment donated.
                        </p>
                    </div>

                    <div className="md:col-span-5 flex flex-wrap md:justify-end gap-3.5">
                        <Link
                            href={user ? '/shop' : '/register'}
                            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-sm bg-[#F6E3A6] text-[#2C2611] text-xs uppercase tracking-[0.18em] font-semibold hover:bg-white transition"
                        >
                            {user ? 'Shop the drop' : 'Join the list'} <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                        <Link
                            href="/studio"
                            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-sm border border-[#FAF5E4]/35 text-[#FAF5E4] text-xs uppercase tracking-[0.18em] hover:border-[#F6E3A6] transition"
                        >
                            Open studio
                        </Link>
                    </div>
                </div>
            </MotionReveal>
        </section>
    );
}
