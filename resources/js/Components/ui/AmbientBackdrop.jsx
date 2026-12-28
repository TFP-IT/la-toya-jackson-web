export default function AmbientBackdrop() {
    return (
        <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
            {/* Subtle top champagne atelier studio dome light */}
            <div
                className="absolute -top-40 left-1/2 -translate-x-1/2 w-[960px] h-[520px] rounded-full blur-3xl opacity-75"
                style={{
                    background:
                        'radial-gradient(ellipse at center, rgba(200, 169, 110, 0.14) 0%, rgba(200, 169, 110, 0.04) 48%, transparent 75%)',
                }}
            />

            {/* Cool titanium slate lateral highlight for glass refraction */}
            <div
                className="absolute top-[28%] -left-48 w-[560px] h-[560px] rounded-full blur-3xl opacity-55"
                style={{
                    background:
                        'radial-gradient(circle, rgba(148, 163, 184, 0.10) 0%, rgba(30, 41, 59, 0.05) 55%, transparent 75%)',
                }}
            />

            {/* Restrained emerald undertone on lower right for circular/humanity depth */}
            <div
                className="absolute bottom-[-120px] -right-40 w-[620px] h-[620px] rounded-full blur-3xl opacity-50"
                style={{
                    background:
                        'radial-gradient(circle, rgba(16, 185, 129, 0.09) 0%, rgba(6, 78, 59, 0.04) 50%, transparent 75%)',
                }}
            />

            {/* Ultra-fine architectural coordinate grid */}
            <div
                className="absolute inset-0 opacity-[0.035]"
                style={{
                    backgroundImage:
                        'linear-gradient(to right, rgba(255,255,255,0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.45) 1px, transparent 1px)',
                    backgroundSize: '72px 72px',
                    maskImage: 'radial-gradient(ellipse at 50% 35%, black 35%, transparent 85%)',
                    WebkitMaskImage: 'radial-gradient(ellipse at 50% 35%, black 35%, transparent 85%)',
                }}
            />
        </div>
    );
}
