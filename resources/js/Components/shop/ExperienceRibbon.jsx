import { Link } from '@inertiajs/react';
import { Award, Crown, Gavel, Palette, PenTool, Repeat, ShoppingBag, Sparkles, Tag } from 'lucide-react';

const EXPERIENCE_ITEMS = [
    {
        title: 'Design Studio',
        caption: 'Build custom pieces',
        href: '/studio',
        icon: Palette,
        accent: 'border-[#E7C888]/45 text-[#F4DCA7] bg-[#E7C888]/15',
        chip: 'Create',
    },
    {
        title: 'Community Design',
        caption: 'Vote seasonal drops',
        href: '/creators',
        icon: Crown,
        accent: 'border-rose-400/45 text-rose-300 bg-rose-500/20',
        chip: 'Live Vote',
    },
    {
        title: 'Customization',
        caption: 'Finish & colorways',
        href: '/studio',
        icon: Sparkles,
        accent: 'border-emerald-400/45 text-emerald-300 bg-emerald-500/20',
        chip: '4 Palettes',
    },
    {
        title: 'Competition',
        caption: 'Top 3 creator podium',
        href: '/creators#podium',
        icon: Award,
        accent: 'border-[#F5DF4D]/45 text-[#F5DF4D] bg-[#F5DF4D]/15',
        chip: '1 · 2 · 3',
    },
    {
        title: 'Bargaining',
        caption: '3 curated price offers',
        href: '/shop?bargain=1',
        icon: Tag,
        accent: 'border-emerald-400/45 text-emerald-300 bg-emerald-500/15',
        chip: 'Up to 10%',
    },
    {
        title: 'Auction',
        caption: '1-of-1 archive bidding',
        href: '/auctions',
        icon: Gavel,
        accent: 'border-[#E7C888]/45 text-[#F4DCA7] bg-[#E7C888]/15',
        chip: 'Live Bids',
    },
    {
        title: 'Exchange',
        caption: 'Trade-in & swaps',
        href: '/exchange',
        icon: Repeat,
        accent: 'border-sky-400/45 text-sky-300 bg-sky-500/15',
        chip: 'Escrow',
    },
    {
        title: 'Personalization',
        caption: 'Engraved monogram',
        href: '/shop?customizable=1',
        icon: PenTool,
        accent: 'border-[#E7C888]/50 text-[#F4DCA7] bg-[#D5AA52]/20',
        chip: 'Your Name',
    },
    {
        title: 'Recommendation',
        caption: 'Matched to your style',
        href: '#recommended',
        icon: ShoppingBag,
        accent: 'border-rose-400/45 text-rose-200 bg-rose-500/15',
        chip: 'For You',
    },
];

export default function ExperienceRibbon() {
    return (
        <section className="max-w-[1440px] mx-auto px-6 pt-10 pb-2">
            <div className="rounded-3xl bg-gradient-to-br from-[#271D15] via-[#18130F] to-[#0E0B09] border border-[#E7C888]/30 p-5 sm:p-7 shadow-[0_24px_60px_rgba(32,18,10,0.28)] text-[#F5EFE6]">
                <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
                    <div>
                        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#E7C888]">
                            The Fashion Democracy
                        </span>
                        <h2 className="font-serif text-2xl sm:text-3xl tracking-[0.06em] uppercase text-white mt-0.5">
                            La Toya Jackson Atelier
                        </h2>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#E7C888]/80">
                        9 Interactive Modules →
                    </span>
                </div>

                <div className="flex items-stretch gap-3.5 overflow-x-auto pb-2 snap-x snap-mandatory [scrollbar-width:thin]">
                    {EXPERIENCE_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const inner = (
                            <div className="rounded-2xl p-4 w-44 shrink-0 snap-start bg-white/[0.08] border border-white/15 hover:border-[#F4DCA7]/60 hover:bg-white/[0.13] hover:-translate-y-1 transition-all duration-300 group h-full flex flex-col justify-between backdrop-blur-sm">
                                <div className="flex items-center justify-between gap-2">
                                    <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${item.accent}`}>
                                        <Icon className="w-4 h-4" />
                                    </div>
                                    <span className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#383115]/78 border border-[#E7C888]/45 text-[#F6E3A6]">
                                        {item.chip}
                                    </span>
                                </div>
                                <div className="mt-4">
                                    <div className="font-serif text-base text-white group-hover:text-[#F4DCA7] transition-colors">
                                        {item.title}
                                    </div>
                                    <div className="text-[11px] text-[#CFC7BC] mt-0.5">{item.caption}</div>
                                </div>
                            </div>
                        );

                        if (item.href.startsWith('#')) {
                            return (
                                <a key={item.title} href={item.href}>
                                    {inner}
                                </a>
                            );
                        }

                        return (
                            <Link key={item.title} href={item.href}>
                                {inner}
                            </Link>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
