import { lazy, Suspense, useEffect, useRef, useState } from 'react';

const CoutureNebulaCanvas = lazy(() => import('@/Components/3d/CoutureNebulaCanvas'));

const STOREFRONT_TONES = {
    blush: {
        bg: '#F6DCD4',
        auroraA: 'radial-gradient(54% 52% at 46% 36%, rgba(213, 170, 82, 0.28) 0%, rgba(196, 10, 32, 0.12) 48%, transparent 74%)',
        auroraB: 'radial-gradient(52% 50% at 54% 56%, rgba(232, 184, 214, 0.34) 0%, rgba(246, 220, 212, 0.16) 46%, transparent 75%)',
    },
    rose: {
        bg: '#FCE2E6',
        auroraA: 'radial-gradient(54% 52% at 46% 36%, rgba(196, 10, 32, 0.18) 0%, rgba(213, 170, 82, 0.16) 48%, transparent 74%)',
        auroraB: 'radial-gradient(52% 50% at 54% 56%, rgba(246, 180, 198, 0.38) 0%, transparent 75%)',
    },
    lavender: {
        bg: '#DFD9F7',
        auroraA: 'radial-gradient(54% 52% at 46% 36%, rgba(139, 92, 246, 0.16) 0%, rgba(213, 170, 82, 0.16) 48%, transparent 74%)',
        auroraB: 'radial-gradient(52% 50% at 54% 56%, rgba(196, 181, 253, 0.36) 0%, transparent 75%)',
    },
    cream: {
        bg: '#FFEEDB',
        auroraA: 'radial-gradient(54% 52% at 46% 36%, rgba(213, 170, 82, 0.28) 0%, transparent 74%)',
        auroraB: 'radial-gradient(52% 50% at 54% 56%, rgba(245, 214, 176, 0.38) 0%, transparent 75%)',
    },
    mint: {
        bg: '#D4EFE0',
        auroraA: 'radial-gradient(54% 52% at 46% 36%, rgba(16, 185, 129, 0.18) 0%, rgba(213, 170, 82, 0.16) 48%, transparent 74%)',
        auroraB: 'radial-gradient(52% 50% at 54% 56%, rgba(167, 243, 208, 0.36) 0%, transparent 75%)',
    },
    lilac: {
        bg: '#EAE0FA',
        auroraA: 'radial-gradient(54% 52% at 46% 36%, rgba(168, 85, 247, 0.14) 0%, rgba(213, 170, 82, 0.18) 48%, transparent 74%)',
        auroraB: 'radial-gradient(52% 50% at 54% 56%, rgba(221, 214, 254, 0.38) 0%, transparent 75%)',
    },
};

const GOLD_MOTES = [
    { left: '6%', top: '78%', size: 3, dur: '11s', delay: '-2s' },
    { left: '14%', top: '62%', size: 2.5, dur: '14s', delay: '-7s' },
    { left: '22%', top: '86%', size: 3.5, dur: '12s', delay: '-4s' },
    { left: '31%', top: '48%', size: 2.5, dur: '16s', delay: '-9s' },
    { left: '40%', top: '82%', size: 3, dur: '12s', delay: '-1s' },
    { left: '48%', top: '68%', size: 3.5, dur: '15s', delay: '-11s' },
    { left: '56%', top: '90%', size: 2.5, dur: '11s', delay: '-5s' },
    { left: '65%', top: '52%', size: 3, dur: '17s', delay: '-13s' },
    { left: '74%', top: '78%', size: 2.5, dur: '13s', delay: '-3s' },
    { left: '82%', top: '58%', size: 3.5, dur: '14s', delay: '-8s' },
    { left: '90%', top: '84%', size: 2.5, dur: '12s', delay: '-6s' },
    { left: '95%', top: '44%', size: 3, dur: '16s', delay: '-10s' },
];

function Canvas2DFallback({ mode = 'storefront' }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        if (typeof window === 'undefined') {
            return undefined;
        }
        const canvas = canvasRef.current;
        const ctx = canvas ? canvas.getContext('2d') : null;
        if (!canvas || !ctx) {
            return undefined;
        }

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let width = window.innerWidth || 1280;
        let height = window.innerHeight || 800;
        let rafId = 0;

        const size = () => {
            width = window.innerWidth || 1280;
            height = window.innerHeight || 800;
            const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        const strokeA = mode === 'backstage' ? 'rgba(231, 200, 136, 0.24)' : 'rgba(184, 135, 50, 0.28)';
        const strokeB = mode === 'backstage' ? 'rgba(196, 10, 32, 0.16)' : 'rgba(196, 10, 32, 0.18)';

        const draw = (timeSec) => {
            ctx.clearRect(0, 0, width, height);
            [
                { y: height * 0.38, amp: 44, freq: 0.003, speed: 0.55, color: strokeA },
                { y: height * 0.66, amp: 36, freq: 0.0026, speed: -0.42, color: strokeB },
            ].forEach((wave, idx) => {
                ctx.beginPath();
                ctx.strokeStyle = wave.color;
                ctx.lineWidth = 1.3;
                for (let x = 0; x <= width + 24; x += 24) {
                    const y = wave.y + Math.sin(x * wave.freq + timeSec * wave.speed + idx) * wave.amp;
                    if (x === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.stroke();
            });
        };

        size();
        if (reducedMotion) {
            draw(0);
            const onStaticResize = () => {
                size();
                draw(0);
            };
            window.addEventListener('resize', onStaticResize, { passive: true });
            return () => window.removeEventListener('resize', onStaticResize);
        }

        const loop = (now) => {
            if (!document.hidden) {
                draw(now * 0.001);
            }
            rafId = requestAnimationFrame(loop);
        };
        rafId = requestAnimationFrame(loop);
        window.addEventListener('resize', size, { passive: true });

        return () => {
            if (rafId) cancelAnimationFrame(rafId);
            window.removeEventListener('resize', size);
        };
    }, [mode]);

    return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
}

export default function AmbientBackdrop({ mode = 'storefront' }) {
    const spotlightRef = useRef(null);
    const [useWebGL, setUseWebGL] = useState(true);
    const [tone, setTone] = useState('blush');

    useEffect(() => {
        if (typeof window === 'undefined') {
            return undefined;
        }
        const onToneChange = (event) => {
            const next = event?.detail;
            if (typeof next === 'string' && STOREFRONT_TONES[next]) {
                setTone(next);
            }
        };
        window.addEventListener('ltj:ambient-tone', onToneChange);
        return () => window.removeEventListener('ltj:ambient-tone', onToneChange);
    }, []);

    useEffect(() => {
        if (
            typeof window === 'undefined' ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
            window.matchMedia('(hover: none)').matches
        ) {
            return undefined;
        }

        let rafId = 0;
        let nextX = 50;
        let nextY = 26;

        const commitSpotlight = () => {
            if (spotlightRef.current) {
                spotlightRef.current.style.setProperty('--amb-x', `${nextX}%`);
                spotlightRef.current.style.setProperty('--amb-y', `${nextY}%`);
            }
            rafId = 0;
        };

        const onPointerMove = (e) => {
            const w = window.innerWidth || 1;
            const h = window.innerHeight || 1;
            nextX = Number(((e.clientX / w) * 100).toFixed(1));
            nextY = Number(((e.clientY / h) * 100).toFixed(1));
            if (!rafId) {
                rafId = requestAnimationFrame(commitSpotlight);
            }
        };

        window.addEventListener('mousemove', onPointerMove, { passive: true });
        return () => {
            window.removeEventListener('mousemove', onPointerMove);
            if (rafId) {
                cancelAnimationFrame(rafId);
            }
        };
    }, []);

    const isBackstage = mode === 'backstage';
    const storefrontPalette = STOREFRONT_TONES[tone] || STOREFRONT_TONES.blush;

    return (
        <div
            className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-colors duration-700"
            style={{
                backgroundColor: isBackstage ? '#2B2320' : storefrontPalette.bg,
            }}
            aria-hidden="true"
        >
            {/* Subtle Couture Architectural Diagonal Pattern */}
            <div
                className="absolute inset-0"
                style={{
                    backgroundImage: isBackstage
                        ? 'repeating-linear-gradient(135deg, rgba(231, 200, 136, 0.045) 0px, rgba(231, 200, 136, 0.045) 1px, transparent 1px, transparent 72px)'
                        : 'repeating-linear-gradient(135deg, rgba(168, 125, 56, 0.07) 0px, rgba(168, 125, 56, 0.07) 1px, transparent 1px, transparent 72px)',
                    maskImage: 'radial-gradient(ellipse 85% 75% at 50% 28%, black 15%, transparent 85%)',
                    WebkitMaskImage:
                        'radial-gradient(ellipse 85% 75% at 50% 28%, black 15%, transparent 85%)',
                }}
            />

            {/* Primary Silk Aurora */}
            <div
                className="ltj-aurora-a absolute -top-28 -left-24 w-[1040px] h-[680px]"
                style={{
                    background: isBackstage
                        ? 'radial-gradient(54% 52% at 48% 42%, rgba(231, 200, 136, 0.28) 0%, rgba(184, 138, 66, 0.12) 46%, transparent 74%)'
                        : storefrontPalette.auroraA,
                }}
            />

            {/* Secondary Silk Aurora */}
            <div
                className="ltj-aurora-b absolute -bottom-32 -right-20 w-[980px] h-[720px]"
                style={{
                    background: isBackstage
                        ? 'radial-gradient(52% 50% at 52% 54%, rgba(196, 10, 32, 0.18) 0%, rgba(16, 185, 129, 0.14) 45%, transparent 75%)'
                        : storefrontPalette.auroraB,
                }}
            />

            {/* Architectural Rotating Champagne Orbital Halos */}
            <div
                className={`ltj-orbit-cw hidden md:block absolute -top-16 right-[4%] w-[520px] h-[520px] rounded-full border ${
                    isBackstage ? 'border-[#E7C888]/18' : 'border-[#A87E37]/24'
                }`}
                aria-hidden="true"
            >
                <span
                    className="absolute top-1/2 -left-1.5 w-2.5 h-2.5 rounded-full bg-[#D5AA52]"
                    style={{ boxShadow: '0 0 14px rgba(213, 170, 82, 0.85)' }}
                />
                <span
                    className="absolute -bottom-1 left-1/2 w-2 h-2 rounded-full bg-[#C40A20]"
                    style={{ boxShadow: '0 0 12px rgba(196, 10, 32, 0.65)' }}
                />
            </div>

            <div
                className={`ltj-orbit-ccw hidden md:block absolute -top-44 right-[-6%] w-[740px] h-[740px] rounded-full border border-dashed ${
                    isBackstage ? 'border-[#E7C888]/12' : 'border-[#8E6727]/20'
                }`}
                aria-hidden="true"
            >
                <span
                    className="absolute top-[14%] right-[14%] w-2 h-2 rounded-full bg-[#E7C888]"
                    style={{ boxShadow: '0 0 12px rgba(231, 200, 136, 0.85)' }}
                />
            </div>

            {/* Sweeping Runway Diagonal Champagne Light Beam */}
            <div
                className="ltj-beam-sweep absolute -inset-y-16 -left-1/3 w-[32%]"
                style={{
                    background: isBackstage
                        ? 'linear-gradient(90deg, transparent 0%, rgba(244, 220, 167, 0.08) 45%, rgba(255, 255, 255, 0.05) 50%, rgba(231, 200, 136, 0.08) 55%, transparent 100%)'
                        : 'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.36) 45%, rgba(246, 227, 166, 0.28) 50%, rgba(255, 255, 255, 0.36) 55%, transparent 100%)',
                }}
            />

            {/* Lazy-Loaded Three.js WebGL Silk Wave & Volumetric Dust Field with 2D Canvas Fallback */}
            {useWebGL ? (
                <Suspense fallback={<Canvas2DFallback mode={mode} />}>
                    <CoutureNebulaCanvas mode={mode} onUnavailable={() => setUseWebGL(false)} />
                </Suspense>
            ) : (
                <Canvas2DFallback mode={mode} />
            )}

            {/* Cursor-Responsive Atelier Spotlight */}
            <div
                ref={spotlightRef}
                className="absolute inset-0"
                style={{
                    background: isBackstage
                        ? 'radial-gradient(620px circle at var(--amb-x, 50%) var(--amb-y, 26%), rgba(231, 200, 136, 0.14) 0%, rgba(231, 200, 136, 0.04) 44%, transparent 72%)'
                        : 'radial-gradient(620px circle at var(--amb-x, 50%) var(--amb-y, 26%), rgba(255, 255, 255, 0.42) 0%, rgba(213, 170, 82, 0.10) 44%, transparent 72%)',
                }}
            />

            {/* Rising Luminous Gold Dust Motes */}
            {GOLD_MOTES.map((mote, idx) => (
                <span
                    key={idx}
                    className={`ltj-mote absolute rounded-full ${isBackstage ? 'bg-[#F7E3B5]' : 'bg-[#C99838]'}`}
                    style={{
                        left: mote.left,
                        top: mote.top,
                        width: `${mote.size}px`,
                        height: `${mote.size}px`,
                        '--mote-dur': mote.dur,
                        animationDelay: mote.delay,
                        boxShadow: isBackstage
                            ? '0 0 10px rgba(244, 220, 167, 0.85)'
                            : '0 0 10px rgba(201, 152, 56, 0.6)',
                    }}
                />
            ))}
        </div>
    );
}
