import { Link } from '@inertiajs/react';
import { ArrowUpRight, Ruler, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import ProductVisualStage from '@/Components/ui/ProductVisualStage';

const RULER_ZONES = [
    {
        key: 'all',
        label: 'All',
        heading: 'LOOK',
        scale: 1,
        translateY: 0,
        canvasBg: '#F6D4D2',
        ambient: 'blush',
    },
    {
        key: 'glasses',
        label: 'Glasses',
        heading: 'GLASSES',
        scale: 1.5,
        translateY: 22,
        canvasBg: '#FADCE2',
        ambient: 'rose',
    },
    {
        key: 'clothes',
        label: 'Clothes',
        heading: 'CLOTHES',
        scale: 1.32,
        translateY: 6,
        canvasBg: '#DCD6F7',
        ambient: 'lavender',
    },
    {
        key: 'bags',
        label: 'Bags',
        heading: 'BAGS',
        scale: 1.38,
        translateY: -4,
        canvasBg: '#FFEEDB',
        ambient: 'cream',
    },
    {
        key: 'pants',
        label: 'Pants',
        heading: 'PANTS',
        scale: 1.36,
        translateY: -18,
        canvasBg: '#D2F1DF',
        ambient: 'mint',
    },
    {
        key: 'shoes',
        label: 'Shoes',
        heading: 'SHOES',
        scale: 1.48,
        translateY: -30,
        canvasBg: '#EAE0FA',
        ambient: 'lilac',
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

    useEffect(() => {
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('ltj:ambient-tone', { detail: activeConfig.ambient }));
        }
        return () => {
            if (typeof window !== 'undefined') {
                window.dispatchEvent(new CustomEvent('ltj:ambient-tone', { detail: 'blush' }));
            }
        };
    }, [activeConfig.ambient]);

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
        <div
            className="rounded-3xl border border-black/10 overflow-hidden mb-10 shadow-[0_24px_60px_rgba(42,24,16,0.16)] transition-colors duration-700"
            style={{ backgroundColor: activeConfig.canvasBg }}
        >
            <div className="grid lg:grid-cols-12">
                {/* Editorial Silhouette Stage + Focal Zoom + Saffron Measuring Ruler */}
                <div className="lg:col-span-7 relative min-h-[380px] sm:min-h-[440px] flex items-center justify-center overflow-hidden border-b lg:border-b-0 lg:border-r border-black/10">
                    {/* Giant Crisp White Editorial Backdrop Watermark */}
                    <div
                        aria-hidden="true"
                        className="absolute inset-x-0 top-6 text-center font-serif text-6xl sm:text-8xl tracking-[0.12em] text-white/80 select-none pointer-events-none"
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
                            {/* Head & Rose-Tint Atelier Sunglasses silhouette */}
                            <circle cx="110" cy="48" r="16" stroke="#121214" strokeWidth="1.5" fill="rgba(255,255,255,0.45)" />
                            <rect x="97" y="42" width="11" height="7" rx="3" fill="#C40A20" stroke="#121214" strokeWidth="1.2" />
                            <rect x="112" y="42" width="11" height="7" rx="3" fill="#C40A20" stroke="#121214" strokeWidth="1.2" />
                            {/* Couture Crimson Tailored Suit Jacket */}
                            <path
                                d="M84 74 L110 92 L136 74 L158 92 L166 174 L144 176 L138 116 L142 182 L78 182 L82 116 L76 176 L54 174 L62 92 Z"
                                fill="#C40A20"
                                stroke="#121214"
                                strokeWidth="1.5"
                                strokeLinejoin="round"
                            />
                            {/* Structured Ivory Tote Bag */}
                            <path d="M144 156 C144 142, 162 142, 162 156" stroke="#8E6727" strokeWidth="1.8" />
                            <rect x="134" y="156" width="38" height="34" rx="5" fill="#DCEBFB" stroke="#121214" strokeWidth="1.4" />
                            {/* Tailored Trousers */}
                            <path
                                d="M80 182 L140 182 L146 286 L116 286 L110 218 L104 286 L74 286 Z"
                                fill="#B00B1F"
                                stroke="#121214"
                                strokeWidth="1.4"
                            />
                            {/* Ivory Ankle Boots */}
                            <path d="M74 286 L104 286 L106 314 L64 314 L74 298 Z" fill="#FAF8F4" stroke="#121214" strokeWidth="1.4" />
                            <path d="M116 286 L146 286 L156 314 L114 314 L116 298 Z" fill="#FAF8F4" stroke="#121214" strokeWidth="1.4" />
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
                                            ? 'bg-[#FAD75B] scale-125 shadow-[0_0_20px_rgba(250,215,91,0.95)] border-2 border-[#2A240E]'
                                            : 'bg-[#383115]/84 border-2 border-[#F5E1A4] hover:scale-110'
                                    }`}
                                    aria-label={`Inspect ${spot.zone}`}
                                >
                                    <span className={`w-1.5 h-1.5 rounded-full ${isHot ? 'bg-[#2A240E]' : 'bg-[#F5DF4D]'}`} />
                                </button>
                            );
                        })}
                    </div>

                    {/* Vibrant Saffron-Gold Measuring Tape Ruler Rail */}
                    <div className="relative z-20 self-stretch my-4 mr-4 ml-auto w-24 sm:w-28 rounded-2xl bg-gradient-to-b from-[#FCE166] via-[#FAD75B] to-[#E6B83B] text-[#121214] py-3 px-2 flex flex-col justify-between shadow-[0_14px_36px_rgba(42,24,16,0.22)] border border-[#121214]/15">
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
                                    className={`relative text-left px-2.5 py-1.5 rounded-full text-[11px] font-semibold transition-all cursor-pointer flex items-center justify-between ${
                                        active
                                            ? 'bg-[#383115] text-[#FAF5E4] shadow-[0_4px_14px_rgba(56,49,21,0.32)] scale-[1.03]'
                                            : 'text-[#2C2611]/85 hover:bg-[#383115]/10'
                                    }`}
                                >
                                    <span>{item.label}</span>
                                    <span className="font-mono text-[8px] opacity-60">–</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Matching Crisp White Head-to-Toe Shoppable Tray */}
                <div className="lg:col-span-5 p-6 flex flex-col justify-between gap-4 bg-white/85 backdrop-blur-md">
                    <div>
                        <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] bg-[#383115] text-[#FAF5E4] px-3 py-1 rounded-full shadow-[0_0_12px_rgba(213,170,82,0.20)]">
                                <Sparkles className="w-3 h-3 text-[#F5DF4D]" /> Head to Toe
                            </span>
                            <span className="font-mono text-[11px] px-2.5 py-0.5 rounded-full bg-[#383115]/10 text-[#2C2611] font-medium">
                                {activeConfig.label} · {trayProducts.length} {trayProducts.length === 1 ? 'piece' : 'pieces'}
                            </span>
                        </div>
                        <h3 className="font-serif text-2xl text-[#121214] mt-3">Shop the Look</h3>
                        <p className="text-xs text-[#5C554D] mt-1">
                            Tap any hotspot or slide along the ruler to focus and isolate matching silhouettes.
                        </p>
                    </div>

                    <div className="space-y-3 max-h-[290px] overflow-y-auto pr-1">
                        {trayProducts.map((prod) => (
                            <Link
                                key={prod.id}
                                href={`/products/${prod.slug}`}
                                className="rounded-2xl p-3 flex items-center gap-3.5 bg-white border border-black/10 hover:border-[#C99838] shadow-sm transition group"
                            >
                                <div className="w-16 h-16 shrink-0">
                                    <ProductVisualStage product={prod} heightClass="h-16" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="font-mono text-[10px] text-[#8E641D] font-semibold">{prod.sku}</div>
                                    <div className="font-serif text-sm text-[#121214] truncate group-hover:text-[#C40A20] transition-colors">
                                        {prod.name}
                                    </div>
                                    <div className="font-mono text-xs text-[#121214] font-semibold mt-0.5">
                                        {symbol}
                                        {(Number(prod.base_price) * rate).toFixed(2)}
                                    </div>
                                </div>
                                <ArrowUpRight className="w-4 h-4 text-[#8E641D] shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
