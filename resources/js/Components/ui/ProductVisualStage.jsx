function detectSilhouette(product) {
    const haystack = `${product?.name || ''} ${product?.sku || ''} ${product?.category?.name || ''}`.toLowerCase();

    if (haystack.includes('sunglass') || haystack.includes('glass') || haystack.includes('eyewear')) return 'glasses';
    if (haystack.includes('tote') || haystack.includes('bag') || haystack.includes('handbag')) return 'bag';
    if (haystack.includes('boot') || haystack.includes('shoe') || haystack.includes('sneaker')) return 'shoes';
    if (haystack.includes('bomber')) return 'bomber';
    if (haystack.includes('trench') || haystack.includes('coat')) return 'trench';
    if (haystack.includes('hoodie') || haystack.includes('fleece')) return 'hoodie';
    if (haystack.includes('trouser') || haystack.includes('pant')) return 'trouser';
    if (haystack.includes('blazer') || haystack.includes('jacket')) return 'blazer';
    if (haystack.includes('gown') || haystack.includes('dress')) return 'gown';

    return 'atelier';
}

function GarmentSketch({ kind }) {
    const stroke = 'currentColor';
    const muted = '#B88732';
    const fill = 'rgba(213, 170, 82, 0.09)';

    if (kind === 'glasses') {
        return (
            <svg viewBox="0 0 120 120" className="w-24 h-24 ltj-ink" fill="none" aria-hidden="true">
                <path
                    d="M14 52 C14 40, 48 40, 52 52 C52 68, 22 74, 16 60 Z M68 52 C72 40, 106 40, 106 52 C104 68, 68 68, 68 52 Z"
                    fill="rgba(196, 10, 32, 0.14)"
                    stroke={stroke}
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                />
                <path d="M52 50 Q60 45 68 50" stroke={muted} strokeWidth="1.6" />
                <line x1="14" y1="50" x2="6" y2="46" stroke={muted} strokeWidth="1.4" />
                <line x1="106" y1="50" x2="114" y2="46" stroke={muted} strokeWidth="1.4" />
            </svg>
        );
    }

    if (kind === 'bag') {
        return (
            <svg viewBox="0 0 120 120" className="w-24 h-24 ltj-ink" fill="none" aria-hidden="true">
                <path d="M44 40 C44 20, 76 20, 76 40" stroke={muted} strokeWidth="2.2" strokeLinecap="round" />
                <rect x="24" y="40" width="72" height="58" rx="8" fill={fill} stroke={stroke} strokeWidth="1.5" />
                <path d="M24 56 L60 66 L96 56" stroke={muted} strokeWidth="1.3" className="ltj-sketch-seam" />
                <rect x="54" y="62" width="12" height="8" rx="2" stroke={muted} strokeWidth="1.3" />
            </svg>
        );
    }

    if (kind === 'shoes') {
        return (
            <svg viewBox="0 0 120 120" className="w-24 h-24 ltj-ink" fill="none" aria-hidden="true">
                <path
                    d="M36 26 L62 24 L60 56 C62 66, 78 76, 98 80 C104 82, 104 92, 94 94 L32 94 L34 72 L36 26 Z"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                />
                <path d="M32 94 L46 94 L44 76 M58 94 L94 94" stroke={muted} strokeWidth="1.4" />
                <line x1="48" y1="30" x2="48" y2="56" stroke={muted} strokeWidth="1.1" className="ltj-sketch-seam" />
            </svg>
        );
    }

    if (kind === 'bomber') {
        return (
            <svg viewBox="0 0 120 120" className="w-24 h-24 ltj-ink" fill="none" aria-hidden="true">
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
            <svg viewBox="0 0 120 120" className="w-24 h-24 ltj-ink" fill="none" aria-hidden="true">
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
            <svg viewBox="0 0 120 120" className="w-24 h-24 ltj-ink" fill="none" aria-hidden="true">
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
            <svg viewBox="0 0 120 120" className="w-24 h-24 ltj-ink" fill="none" aria-hidden="true">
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
            <svg viewBox="0 0 120 120" className="w-24 h-24 ltj-ink" fill="none" aria-hidden="true">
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
            <svg viewBox="0 0 120 120" className="w-24 h-24 ltj-ink" fill="none" aria-hidden="true">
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
        <svg viewBox="0 0 120 120" className="w-24 h-24 ltj-ink" fill="none" aria-hidden="true">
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
}) {
    const kind = detectSilhouette(product);
    const photoUrl = product?.thumbnail_url || product?.image_url || null;

    return (
        <div
            className={`relative w-full ${heightClass} rounded-sm overflow-hidden flex items-center justify-center group ltj-glass-well`}
        >
            {/* Warm Blush & Champagne Studio Overhead Light Cone */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(240px 140px at 50% 8%, rgba(213, 170, 82, 0.22), transparent 68%), radial-gradient(200px 120px at 50% 100%, rgba(196, 10, 32, 0.08), transparent 72%)',
                }}
            />

            {/* Corner Atelier Grid Details */}
            {!photoUrl && (
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-3 border border-dashed border-[#C99838]/30 rounded-sm transition-colors duration-300 group-hover:border-[#C99838]/60"
                />
            )}

            {/* Reflection Sweep on Hover */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -left-full w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent -skew-x-12 transition-transform duration-700 ease-out group-hover:translate-x-[350%]"
            />

            {photoUrl ? (
                <img
                    src={photoUrl}
                    alt={product?.name || 'LTJ Piece'}
                    className="relative z-10 w-full h-full object-cover opacity-95 group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                />
            ) : (
                <div className="relative z-10 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5 group-hover:scale-105">
                    <GarmentSketch kind={kind} />
                </div>
            )}

            {/* Tier / Custom Badge */}
            {badge && (
                <span className="absolute top-3 left-3 z-20 rounded-sm bg-[#383115]/86 px-2.5 py-0.5 text-[9px] font-medium uppercase tracking-[0.18em] text-[#FAF5E4]">
                    {badge}
                </span>
            )}

            {/* SKU Tag (only for sketch placeholders without photography) */}
            {!photoUrl && product?.sku && (
                <span className="absolute bottom-2.5 right-3 z-20 font-mono text-[9px] uppercase tracking-[0.18em] ltj-muted">
                    {product.sku}
                </span>
            )}
        </div>
    );
}
