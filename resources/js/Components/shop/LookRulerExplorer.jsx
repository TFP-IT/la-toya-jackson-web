import { Link } from '@inertiajs/react';
import { ArrowUpRight, Ruler, Sparkles } from 'lucide-react';
import { useState } from 'react';
import ProductVisualStage from '@/Components/ui/ProductVisualStage';

const RULER_ZONES = [
    {
        key: 'all',
        label: 'All',
        heading: 'HEAD TO TOE',
        scale: 1,
        translateY: 0,
        glow: 'rgba(231, 200, 136, 0.2)',
    },
    {
        key: 'glasses',
        label: 'Glasses',
        heading: 'EYEWEAR',
        scale: 1.5,
        translateY: 22,
        glow: 'rgba(244, 63, 94, 0.22)',
    },
    {
        key: 'clothes',
        label: 'Clothes',
        heading: 'OUTERWEAR',
        scale: 1.32,
        translateY: 6,
        glow: 'rgba(231, 200, 136, 0.24)',
    },
    {
        key: 'bags',
        label: 'Bags',
        heading: 'HANDBAGS',
        scale: 1.38,
        translateY: -4,
        glow: 'rgba(16, 185, 129, 0.2)',
    },
    {
        key: 'pants',
        label: 'Pants',
        heading: 'TROUSERS',
        scale: 1.36,
        translateY: -18,
        glow: 'rgba(56, 189, 248, 0.2)',
    },
    {
        key: 'shoes',
        label: 'Shoes',
        heading: 'FOOTWEAR',
        scale: 1.48,
        translateY: -30,
        glow: 'rgba(231, 200, 136, 0.25)',
    },
];

const HOTSPOTS = [
    { zone: 'glasses', x: '50%', y: '16%' },
    { zone: 'clothes', x: '43%', y: '37%' },
    { zone: 'bags', x: '67%', y: '53%' },
    { zone: 'pants', x: '48%', y: '68%' },
    { zone: 'shoes', x: '52%', y: '88%' },
];

export default function LookRulerExplorer({ products = [], activeCategory = 'all', onSelectZone, symbol = '$', rate = 1 }) {
    const initialZone = RULER_ZONES.some((z) => z.key === activeCategory) ? activeCategory : 'all';
    const [zone, setZone] = useState(initialZone);

    const activeConfig = RULER_ZONES.find((z) => z.key === zone) || RULER_ZONES[0];

    const chooseZone = (nextKey) => {
        setZone(nextKey);
        onSelectZone?.(nextKey);
    };

    const matchingProducts = products.filter((prod) => {
        if (zone === 'all') {
            return true;
        }
        const hay = `${prod.name} ${prod.description || ''} ${prod.category?.name || ''} ${prod.category?.slug || ''}`.toLowerCase();
        if (zone === 'glasses') return hay.includes('glass') || hay.includes('sunglass') || hay.includes('eyewear');
        if (zone === 'clothes') return hay.includes('bomber') || hay.includes('trench') || hay.includes('hoodie') || hay.includes('blazer') || hay.includes('gown');
        if (zone === 'bags') return hay.includes('bag') || hay.includes('tote');
        if (zone === 'pants') return hay.includes('trouser') || hay.includes('pant');
        if (zone === 'shoes') return hay.includes('boot') || hay.includes('shoe') || hay.includes('sneaker');
        return true;
    });

    const trayProducts = matchingProducts.length > 0 ? matchingProducts : products.slice(0, 4);

    return (
        <div className="ltj-glass-prestige rounded-3xl border border-[#E7C888]/30 overflow-hidden mb-10">
            <div className="grid lg:grid-cols-12">
                {/* Editorial Silhouette Stage + Focal Zoom */}
                <div className="lg:col-span-7 relative min-h-[380px] sm:min-h-[440px] flex items-center justify-center overflow-hidden bg-[#08080B] border-b lg:border-b-0 lg:border-r border-white/10">
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 transition-all duration-700"
                        style={{
                            background: `radial-gradient(circle at 48% 45%, ${activeConfig.glow}, transparent 68%)`,
                        }}
                    />

                    {/* Giant Architectural Backdrop Watermark */}
                    <div
                        aria-hidden="true"
                        className="absolute inset-x-0 top-6 text-center font-serif text-5xl sm:text-7xl tracking-[0.14em] text-white/[0.06] select-none pointer-events-none"
                    >
                        {activeConfig.heading}
                    </div>

                    {/* Silhouette Stage with Smooth Pan/Zoom + Hotspot Pins */}
                    <div
                        className="relative z-10 w-64 h-80 sm:h-96 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                        style={{
                            transform: `scale(${activeConfig.scale}) translateY(${activeConfig.translateY}%)`,
                        }}
                    >
                        <svg viewBox="0 0 220 340" className="w-full h-full" fill="none" aria-hidden="true">
                            {/* Head & Atelier Sunglasses silhouette */}
                            <circle cx="110" cy="48" r="16" stroke="rgba(245,239,230,0.65)" strokeWidth="1.4" />
                            <rect x="97" y="42" width="11" height="7" rx="3" fill="rgba(244,63,94,0.35)" stroke="#E7C888" strokeWidth="1.2" />
                            <rect x="112" y="42" width="11" height="7" rx="3" fill="rgba(244,63,94,0.35)" stroke="#E7C888" strokeWidth="1.2" />
                            {/* Couture Tailored Blazer */}
                            <path
                                d="M84 74 L110 92 L136 74 L158 92 L166 174 L144 176 L138 116 L142 182 L78 182 L82 116 L76 176 L54 174 L62 92 Z"
                                fill="rgba(231,200,136,0.08)"
                                stroke="#F5EFE6"
                                strokeWidth="1.5"
                                strokeLinejoin="round"
                            />
                            {/* Structured Tote Bag */}
                            <path d="M144 156 C144 142, 162 142, 162 156" stroke="#E7C888" strokeWidth="1.5" />
                            <rect x="134" y="156" width="38" height="34" rx="5" fill="rgba(16,185,129,0.16)" stroke="#E7C888" strokeWidth="1.3" />
                            {/* Tailored Wide Trousers */}
                            <path
                                d="M80 182 L140 182 L146 286 L116 286 L110 218 L104 286 L74 286 Z"
                                fill="rgba(255,255,255,0.04)"
                                stroke="rgba(245,239,230,0.85)"
                                strokeWidth="1.4"
                            />
                            {/* Architectural Ankle Boots */}
                            <path d="M74 286 L104 286 L106 314 L64 314 L74 298 Z" fill="rgba(231,200,136,0.2)" stroke="#E7C888" strokeWidth="1.4" />
                            <path d="M116 286 L146 286 L156 314 L114 314 L116 298 Z" fill="rgba(231,200,136,0.2)" stroke="#E7C888" strokeWidth="1.4" />
                        </svg>

                        {HOTSPOTS.map((spot) => {
                            const isHot = zone === spot.zone;
                            return (
                                <button
                                    key={spot.zone}
                                    type="button"
                                    onClick={() => chooseZone(spot.zone)}
                                    style={{ left: spot.x, top: spot.y }}
                                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                                        isHot
                                            ? 'bg-[#E7C888] scale-125 shadow-[0_0_20px_rgba(231,200,136,0.9)]'
                                            : 'bg-black/80 border-2 border-[#E7C888] hover:scale-110'
                                    }`}
                                    aria-label={`Inspect ${spot.zone}`}
                                >
                                    <span className={`w-1.5 h-1.5 rounded-full ${isHot ? 'bg-black' : 'bg-[#E7C888]'}`} />
                                </button>
                            );
                        })}
                    </div>

                    {/* Measuring Tape Ruler Rail */}
                    <div className="relative z-20 self-stretch my-4 mr-4 ml-auto w-24 sm:w-28 rounded-2xl bg-gradient-to-b from-[#E7C888] via-[#D8B467] to-[#C29743] text-[#070709] py-3 px-2 flex flex-col justify-between shadow-[0_12px_36px_rgba(0,0,0,0.65)]">
                        <div className="flex items-center justify-between px-1 pb-1 border-b border-black/20">
                            <span className="font-mono text-[8px] uppercase font-bold tracking-widest">Look</span>
                            <Ruler className="w-3 h-3" />
                        </div>
                        {RULER_ZONES.map((item) => {
                            const active = zone === item.key;
                            return (
                                <button
                                    key={item.key}
                                    type="button"
                                    onClick={() => chooseZone(item.key)}
                                    className={`relative text-left px-2 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer flex items-center justify-between ${
                                        active
                                            ? 'bg-[#070709] text-[#F4DCA7] shadow-md scale-[1.03]'
                                            : 'text-[#070709]/80 hover:bg-black/10'
                                    }`}
                                >
                                    <span>{item.label}</span>
                                    <span className="font-mono text-[8px] opacity-60">–</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Matching Head-to-Toe Shoppable Tray */}
                <div className="lg:col-span-5 p-6 flex flex-col justify-between gap-4 bg-[#0B0B0F]/70">
                    <div>
                        <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#E7C888]">
                                <Sparkles className="w-3.5 h-3.5" /> Head to Toe
                            </span>
                            <span className="font-mono text-[11px] px-2.5 py-0.5 rounded-full ltj-glass-well text-[#F5EFE6]">
                                {activeConfig.label} · {trayProducts.length} {trayProducts.length === 1 ? 'piece' : 'pieces'}
                            </span>
                        </div>
                        <h3 className="font-serif text-2xl text-[#F5EFE6] mt-2">Shop the Look</h3>
                        <p className="text-xs text-[#B4ADA2] mt-1">
                            Tap any marker on the look silhouette or slide along the ruler to isolate curated matching silhouettes.
                        </p>
                    </div>

                    <div className="space-y-3 max-h-[290px] overflow-y-auto pr-1">
                        {trayProducts.map((prod) => (
                            <Link
                                key={prod.id}
                                href={`/products/${prod.slug}`}
                                className="ltj-glass-panel rounded-2xl p-3 flex items-center gap-3.5 border border-white/10 hover:border-[#E7C888]/45 transition group"
                            >
                                <div className="w-16 h-16 shrink-0">
                                    <ProductVisualStage product={prod} heightClass="h-16" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="font-mono text-[10px] text-[#E7C888]">{prod.sku}</div>
                                    <div className="font-serif text-sm text-[#F5EFE6] truncate group-hover:text-[#E7C888] transition-colors">
                                        {prod.name}
                                    </div>
                                    <div className="font-mono text-xs text-[#B4ADA2] mt-0.5">
                                        {symbol}
                                        {(Number(prod.base_price) * rate).toFixed(2)}
                                    </div>
                                </div>
                                <ArrowUpRight className="w-4 h-4 text-[#E7C888] shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
