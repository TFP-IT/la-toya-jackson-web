function detectSilhouette(product) {
    const haystack = `${product?.name || ''} ${product?.sku || ''}`.toLowerCase();

    if (haystack.includes('bomber')) return 'bomber';
    if (haystack.includes('trench') || haystack.includes('coat')) return 'trench';
    if (haystack.includes('hoodie') || haystack.includes('fleece')) return 'hoodie';
    if (haystack.includes('trouser') || haystack.includes('pant')) return 'trouser';
    if (haystack.includes('blazer') || haystack.includes('jacket')) return 'blazer';
    if (haystack.includes('gown') || haystack.includes('dress')) return 'gown';

    return 'atelier';
}

function GarmentSketch({ kind, darkSurface }) {
    const stroke = darkSurface ? 'rgba(246, 244, 239, 0.78)' : 'rgba(22, 22, 24, 0.78)';
    const muted = darkSurface ? 'rgba(215, 190, 148, 0.65)' : 'rgba(140, 106, 61, 0.62)';
    const fill = darkSurface ? 'rgba(255, 255, 255, 0.04)' : 'rgba(255, 255, 255, 0.58)';

    if (kind === 'bomber') {
        return (
            <svg viewBox="0 0 120 120" className="w-24 h-24" fill="none" aria-hidden="true">
                <path
                    d="M44 22 Q60 28 76 22 L98 36 L106 76 L88 80 L84 52 L84 94 L36 94 L36 52 L32 80 L14 76 L22 36 Z"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                />
                <line x1="60" y1="25" x2="60" y2="94" stroke={muted} strokeWidth="1.2" className="ltj-sketch-seam" />
                <path d="M36 88 L84 88" stroke={muted} strokeWidth="1.2" className="ltj-sketch-seam" />
            </svg>
        );
    }

    if (kind === 'trench') {
        return (
            <svg viewBox="0 0 120 120" className="w-24 h-24" fill="none" aria-hidden="true">
                <path
                    d="M46 16 L60 22 L74 16 L94 30 L102 82 L86 84 L82 48 L88 104 L32 104 L38 48 L34 84 L18 82 L26 30 Z"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                />
                <path d="M46 16 L56 44 M74 16 L64 44" stroke={muted} strokeWidth="1.2" className="ltj-sketch-seam" />
                <rect x="37" y="58" width="46" height="5" rx="1" stroke={muted} strokeWidth="1.2" className="ltj-sketch-seam" />
            </svg>
        );
    }

    if (kind === 'hoodie') {
        return (
            <svg viewBox="0 0 120 120" className="w-24 h-24" fill="none" aria-hidden="true">
                <path
                    d="M42 28 C44 14, 76 14, 78 28 L98 38 L104 80 L88 82 L84 50 L84 96 L36 96 L36 50 L32 82 L16 80 L22 38 Z"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                />
                <path d="M46 28 Q60 36 74 28" stroke={muted} strokeWidth="1.2" className="ltj-sketch-seam" />
                <path d="M44 68 L76 68 L79 84 L41 84 Z" stroke={muted} strokeWidth="1.2" className="ltj-sketch-seam" />
            </svg>
        );
    }

    if (kind === 'trouser') {
        return (
            <svg viewBox="0 0 120 120" className="w-24 h-24" fill="none" aria-hidden="true">
                <path
                    d="M36 20 L84 20 L88 104 L64 104 L60 52 L56 104 L32 104 Z"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                />
                <line x1="36" y1="28" x2="84" y2="28" stroke={muted} strokeWidth="1.2" className="ltj-sketch-seam" />
                <line x1="48" y1="28" x2="46" y2="48" stroke={muted} strokeWidth="1.1" className="ltj-sketch-seam" />
                <line x1="72" y1="28" x2="74" y2="48" stroke={muted} strokeWidth="1.1" className="ltj-sketch-seam" />
            </svg>
        );
    }

    if (kind === 'blazer') {
        return (
            <svg viewBox="0 0 120 120" className="w-24 h-24" fill="none" aria-hidden="true">
                <path
                    d="M45 18 L60 34 L75 18 L94 30 L102 82 L86 84 L82 48 L84 98 L36 98 L38 48 L34 84 L18 82 L26 30 Z"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                />
                <path d="M45 18 L52 48 L60 34 L68 48 L75 18" stroke={muted} strokeWidth="1.2" className="ltj-sketch-seam" />
                <line x1="60" y1="48" x2="60" y2="98" stroke={muted} strokeWidth="1.1" className="ltj-sketch-seam" />
            </svg>
        );
    }

    if (kind === 'gown') {
        return (
            <svg viewBox="0 0 120 120" className="w-24 h-24" fill="none" aria-hidden="true">
                <path
                    d="M44 20 L52 20 L60 34 L68 20 L76 20 L80 42 L74 52 L94 106 L26 106 L46 52 L40 42 Z"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth="1.4"
                    strokeLinejoin="round"
                />
                <line x1="46" y1="52" x2="74" y2="52" stroke={muted} strokeWidth="1.2" className="ltj-sketch-seam" />
                <path d="M54 52 L46 106 M66 52 L74 106" stroke={muted} strokeWidth="1" className="ltj-sketch-seam" />
            </svg>
        );
    }

    return (
        <svg viewBox="0 0 120 120" className="w-24 h-24" fill="none" aria-hidden="true">
            <path
                d="M46 22 Q60 30 74 22 L92 36 L86 96 L34 96 L28 36 Z"
                fill={fill}
                stroke={stroke}
                strokeWidth="1.4"
                strokeLinejoin="round"
            />
            <line x1="60" y1="26" x2="60" y2="96" stroke={muted} strokeWidth="1.1" className="ltj-sketch-seam" />
        </svg>
    );
}

export default function ProductVisualStage({
    product,
    heightClass = 'h-48',
    badge,
    darkSurface = false,
}) {
    const kind = detectSilhouette(product);

    return (
        <div
            className={`relative w-full ${heightClass} rounded-xl overflow-hidden flex items-center justify-center group ${
                darkSurface
                    ? 'bg-black/45 border border-white/10 shadow-[inset_0_2px_8px_rgba(0,0,0,0.65)]'
                    : 'ltj-glass-well'
            }`}
        >
            {/* Subtle diagonal frosted glass reflection sweep on card hover */}
            <div
                className="pointer-events-none absolute -inset-y-8 -left-2/3 w-1/2 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-[420%] opacity-60"
                aria-hidden="true"
            />

            {/* Dynamic floor contact shadow contracting as garment lifts */}
            <div
                className={`pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 w-1/2 h-3 rounded-full blur-md transition-all duration-500 group-hover:scale-x-90 group-hover:opacity-90 ${
                    darkSurface ? 'bg-black/70 opacity-60' : 'bg-[#161618]/12 opacity-75'
                }`}
                aria-hidden="true"
            />

            {product?.image_url ? (
                <img
                    src={product.image_url}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
            ) : (
                <div className="relative z-10 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5 group-hover:scale-[1.03]">
                    <GarmentSketch kind={kind} darkSurface={darkSurface} />
                </div>
            )}

            <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                {product?.sku && (
                    <span
                        className={`font-mono text-[10px] tracking-[0.14em] uppercase px-2.5 py-0.5 rounded-full backdrop-blur-md border transition-colors ${
                            darkSurface
                                ? 'bg-black/55 border-white/15 text-white/85'
                                : 'bg-white/75 border-[#161618]/10 text-[#161618]'
                        }`}
                    >
                        {product.sku}
                    </span>
                )}
                {badge && (
                    <span
                        className={`text-[9px] font-medium uppercase tracking-[0.16em] px-2.5 py-0.5 rounded-full backdrop-blur-md border transition-colors ${
                            darkSurface
                                ? 'bg-[#8C6A3D]/30 border-[#C8A96E]/40 text-[#E7D3AD]'
                                : 'bg-white/80 border-[#8C6A3D]/25 text-[#72532B]'
                        }`}
                    >
                        {badge}
                    </span>
                )}
            </div>
        </div>
    );
}
