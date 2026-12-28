import { Link } from '@inertiajs/react';
import { Award, Crown, Gavel, Palette, PenTool, Repeat, ShoppingBag, Sparkles, Tag } from 'lucide-react';

const EXPERIENCE_ITEMS = [
    {
        title: 'Design Studio',
        caption: 'Build custom pieces',
        href: '/studio',
        icon: Palette,
        accent: 'border-[#E7C888]/35 text-[#E7C888]',
        chip: 'Create',
    },
    {
        title: 'Community Design',
        caption: 'Vote seasonal drops',
        href: '/creators',
        icon: Crown,
        accent: 'border-rose-400/35 text-rose-300',
        chip: 'Live Vote',
    },
    {
        title: 'Customization',
        caption: 'Finish & colorways',
        href: '/studio',
        icon: Sparkles,
        accent: 'border-emerald-400/35 text-emerald-300',
        chip: '4 Palettes',
    },
    {
        title: 'Competition',
        caption: 'Top 3 creator podium',
        href: '/creators#podium',
        icon: Award,
        accent: 'border-amber-300/35 text-amber-200',
        chip: '1 · 2 · 3',
    },
    {
        title: 'Bargaining',
        caption: '3 curated price offers',
        href: '/shop?bargain=1',
        icon: Tag,
        accent: 'border-emerald-400/35 text-emerald-300',
        chip: 'Up to 10%',
    },
    {
        title: 'Auction',
        caption: '1-of-1 archive bidding',
        href: '/auctions',
        icon: Gavel,
        accent: 'border-[#E7C888]/35 text-[#E7C888]',
        chip: 'Live Bids',
    },
    {
        title: 'Exchange',
        caption: 'Trade-in & swaps',
        href: '/exchange',
        icon: Repeat,
        accent: 'border-sky-400/35 text-sky-300',
        chip: 'Escrow',
    },
    {
        title: 'Personalization',
        caption: 'Engraved monogram',
        href: '/shop?customizable=1',
        icon: PenTool,
        accent: 'border-[#E7C888]/40 text-[#E7C888]',
        chip: 'Your Name',
    },
    {
        title: 'Recommendation',
        caption: 'Matched to your style',
        href: '#recommended',
        icon: ShoppingBag,
        accent: 'border-emerald-400/35 text-emerald-200',
        chip: 'For You',
    },
];

export default function ExperienceRibbon() {
    return (
        <section className="max-w-[1440px] mx-auto px-6 pt-12 pb-2">
            <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#E7C888]">
                        The Fashion Democracy
                    </span>
                    <h2 className="font-serif text-2xl sm:text-3xl text-[#F5EFE6] mt-0.5">
                        Explore Every Experience
                    </h2>
                </div>
                <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.2em] text-[#B4ADA2]">
                    9 Interactive Modules →
                </span>
            </div>

            <div className="flex items-stretch gap-3.5 overflow-x-auto pb-3 snap-x snap-mandatory [scrollbar-width:thin]">
                {EXPERIENCE_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const inner = (
                        <div className="ltj-glass-panel rounded-2xl p-4 w-44 shrink-0 snap-start border border-white/10 hover:border-[#E7C888]/45 hover:-translate-y-1 transition-all duration-300 group h-full flex flex-col justify-between">
                            <div className="flex items-center justify-between gap-2">
                                <div className={`w-9 h-9 rounded-xl bg-black/50 border flex items-center justify-center ${item.accent}`}>
                                    <Icon className="w-4 h-4" />
                                </div>
                                <span className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full ltj-glass-well text-[#E7C888]">
                                    {item.chip}
                                </span>
                            </div>
                            <div className="mt-4">
                                <div className="font-serif text-base text-[#F5EFE6] group-hover:text-[#E7C888] transition-colors">
                                    {item.title}
                                </div>
                                <div className="text-[11px] text-[#B4ADA2] mt-0.5">{item.caption}</div>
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
        </section>
    );
}
