import { lazy, Suspense, useEffect, useRef, useState } from 'react';

const CoutureNebulaCanvas = lazy(() => import('@/Components/3d/CoutureNebulaCanvas'));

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

function Canvas2DFallback() {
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

        const draw = (timeSec) => {
            ctx.clearRect(0, 0, width, height);
            [
                { y: height * 0.38, amp: 44, freq: 0.003, speed: 0.55, color: 'rgba(231, 200, 136, 0.22)' },
                { y: height * 0.66, amp: 36, freq: 0.0026, speed: -0.42, color: 'rgba(52, 211, 153, 0.14)' },
            ].forEach((wave, idx) => {
                ctx.beginPath();
                ctx.strokeStyle = wave.color;
                ctx.lineWidth = 1.25;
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
    }, []);

    return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
}

export default function AmbientBackdrop() {
    const spotlightRef = useRef(null);
    const [useWebGL, setUseWebGL] = useState(true);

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

    return (
        <div
            className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#070709]"
            aria-hidden="true"
        >
            {/* Subtle Couture Architectural Diagonal Pattern */}
            <div
                className="absolute inset-0"
                style={{
                    backgroundImage:
                        'repeating-linear-gradient(135deg, rgba(231, 200, 136, 0.045) 0px, rgba(231, 200, 136, 0.045) 1px, transparent 1px, transparent 72px)',
                    maskImage: 'radial-gradient(ellipse 85% 75% at 50% 28%, black 15%, transparent 85%)',
                    WebkitMaskImage:
                        'radial-gradient(ellipse 85% 75% at 50% 28%, black 15%, transparent 85%)',
                }}
            />

            {/* Vivid Drifting Champagne Gold Silk Aurora */}
            <div
                className="ltj-aurora-a absolute -top-28 -left-24 w-[1040px] h-[680px]"
                style={{
                    background:
                        'radial-gradient(54% 52% at 48% 42%, rgba(231, 200, 136, 0.30) 0%, rgba(184, 138, 66, 0.12) 46%, transparent 74%)',
                }}
            />

            {/* Counter-Drifting Imperial Emerald Runway Aurora */}
            <div
                className="ltj-aurora-b absolute -bottom-32 -right-20 w-[980px] h-[720px]"
                style={{
                    background:
                        'radial-gradient(52% 50% at 52% 54%, rgba(16, 185, 129, 0.22) 0%, rgba(12, 82, 59, 0.20) 45%, transparent 75%)',
                }}
            />

            {/* Architectural Rotating Champagne Orbital Halos */}
            <div
                className="ltj-orbit-cw hidden md:block absolute -top-16 right-[4%] w-[520px] h-[520px] rounded-full border border-[#E7C888]/16"
                aria-hidden="true"
            >
                <span
                    className="absolute top-1/2 -left-1.5 w-2.5 h-2.5 rounded-full bg-[#F4DCA7]"
                    style={{ boxShadow: '0 0 14px rgba(244, 220, 167, 0.9)' }}
                />
                <span
                    className="absolute -bottom-1 left-1/2 w-1.5 h-1.5 rounded-full bg-emerald-300"
                    style={{ boxShadow: '0 0 10px rgba(52, 211, 153, 0.85)' }}
                />
            </div>

            <div
                className="ltj-orbit-ccw hidden md:block absolute -top-44 right-[-6%] w-[740px] h-[740px] rounded-full border border-dashed border-[#E7C888]/12"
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
                    background:
                        'linear-gradient(90deg, transparent 0%, rgba(244, 220, 167, 0.08) 45%, rgba(255, 255, 255, 0.05) 50%, rgba(231, 200, 136, 0.08) 55%, transparent 100%)',
                }}
            />

            {/* Lazy-Loaded Three.js WebGL Silk Wave & Volumetric Dust Field with 2D Canvas Fallback */}
            {useWebGL ? (
                <Suspense fallback={<Canvas2DFallback />}>
                    <CoutureNebulaCanvas onUnavailable={() => setUseWebGL(false)} />
                </Suspense>
            ) : (
                <Canvas2DFallback />
            )}

            {/* Cursor-Responsive Atelier Spotlight */}
            <div
                ref={spotlightRef}
                className="absolute inset-0"
                style={{
                    background:
                        'radial-gradient(620px circle at var(--amb-x, 50%) var(--amb-y, 26%), rgba(231, 200, 136, 0.14) 0%, rgba(231, 200, 136, 0.04) 44%, transparent 72%)',
                }}
            />

            {/* Rising Luminous Gold Dust Motes */}
            {GOLD_MOTES.map((mote, idx) => (
                <span
                    key={idx}
                    className="ltj-mote absolute rounded-full bg-[#F7E3B5]"
                    style={{
                        left: mote.left,
                        top: mote.top,
                        width: `${mote.size}px`,
                        height: `${mote.size}px`,
                        '--mote-dur': mote.dur,
                        animationDelay: mote.delay,
                        boxShadow: '0 0 10px rgba(244, 220, 167, 0.85)',
                    }}
                />
            ))}
        </div>
    );
}
