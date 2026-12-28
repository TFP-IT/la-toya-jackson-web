import { Crown, Layers, Sparkles } from 'lucide-react';

export default function ProductVisualStage({ product, heightClass = 'h-44', badge }) {
    const isPrestige = product?.tier === 'prestige';

    return (
        <div
            className={`relative w-full ${heightClass} rounded-xl ltj-glass-well overflow-hidden flex items-center justify-center group`}
        >
            {/* Volumetric spotlight behind garment stage */}
            <div
                className="pointer-events-none absolute inset-0 transition-opacity duration-500 group-hover:opacity-100 opacity-75"
                style={{
                    background: isPrestige
                        ? 'radial-gradient(circle at 50% 42%, rgba(200, 169, 110, 0.22), rgba(200, 169, 110, 0.04) 55%, transparent 80%)'
                        : 'radial-gradient(circle at 50% 42%, rgba(148, 163, 184, 0.16), rgba(200, 169, 110, 0.06) 55%, transparent 80%)',
                }}
            />

            {/* Subtle 3D glass floor ellipse */}
            <div
                className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 w-2/3 h-4 rounded-full blur-md opacity-60"
                style={{
                    background: isPrestige
                        ? 'radial-gradient(ellipse at center, rgba(200, 169, 110, 0.45), transparent 70%)'
                        : 'radial-gradient(ellipse at center, rgba(255, 255, 255, 0.18), transparent 70%)',
                }}
            />

            {product?.image_url ? (
                <img
                    src={product.image_url}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
            ) : (
                <div className="relative z-10 flex flex-col items-center justify-center select-none transition-transform duration-500 group-hover:scale-105">
                    {/* Multi-plane architectural couture prism SVG */}
                    <svg
                        viewBox="0 0 120 120"
                        className="w-24 h-24 drop-shadow-[0_12px_20px_rgba(0,0,0,0.65)]"
                        fill="none"
                        aria-hidden="true"
                    >
                        <polygon
                            points="60,12 104,38 60,64 16,38"
                            fill={isPrestige ? 'rgba(200, 169, 110, 0.14)' : 'rgba(255, 255, 255, 0.06)'}
                            stroke={isPrestige ? 'rgba(223, 195, 141, 0.55)' : 'rgba(255, 255, 255, 0.24)'}
                            strokeWidth="1.2"
                        />
                        <polygon
                            points="16,38 60,64 60,108 16,82"
                            fill={isPrestige ? 'rgba(200, 169, 110, 0.07)' : 'rgba(255, 255, 255, 0.03)'}
                            stroke={isPrestige ? 'rgba(200, 169, 110, 0.35)' : 'rgba(255, 255, 255, 0.14)'}
                            strokeWidth="1.2"
                        />
                        <polygon
                            points="104,38 60,64 60,108 104,82"
                            fill={isPrestige ? 'rgba(200, 169, 110, 0.20)' : 'rgba(255, 255, 255, 0.08)'}
                            stroke={isPrestige ? 'rgba(200, 169, 110, 0.45)' : 'rgba(255, 255, 255, 0.18)'}
                            strokeWidth="1.2"
                        />
                    </svg>
                    <div className="-mt-14 flex items-center justify-center w-9 h-9 rounded-full border border-white/15 bg-black/55 backdrop-blur-md">
                        {isPrestige ? (
                            <Crown className="w-4 h-4 text-[#C8A96E]" />
                        ) : product?.is_customizable ? (
                            <Sparkles className="w-4 h-4 text-[#C8A96E]" />
                        ) : (
                            <Layers className="w-4 h-4 text-white/75" />
                        )}
                    </div>
                </div>
            )}

            {/* Corner metadata glass chips */}
            <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
                {product?.sku && (
                    <span className="font-mono text-[10px] tracking-[0.16em] uppercase px-2.5 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/12 text-white/80">
                        {product.sku}
                    </span>
                )}
                {badge && (
                    <span
                        className={`text-[9px] uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-full backdrop-blur-md border ${
                            isPrestige
                                ? 'bg-[#C8A96E]/20 border-[#C8A96E]/45 text-[#DFC38D]'
                                : 'bg-white/10 border-white/15 text-white/80'
                        }`}
                    >
                        {badge}
                    </span>
                )}
            </div>
        </div>
    );
}
