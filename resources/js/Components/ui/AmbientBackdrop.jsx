import { useEffect, useRef } from 'react';

const GOLD_MOTES = [
    { left: '8%', top: '76%', size: 2.5, dur: '13s', delay: '-2s' },
    { left: '16%', top: '62%', size: 2, dur: '16s', delay: '-7s' },
    { left: '24%', top: '84%', size: 3, dur: '15s', delay: '-4s' },
    { left: '34%', top: '48%', size: 2, dur: '18s', delay: '-9s' },
    { left: '43%', top: '82%', size: 2.5, dur: '14s', delay: '-1s' },
    { left: '54%', top: '68%', size: 3, dur: '17s', delay: '-11s' },
    { left: '62%', top: '88%', size: 2, dur: '13s', delay: '-5s' },
    { left: '70%', top: '54%', size: 2.5, dur: '19s', delay: '-13s' },
    { left: '78%', top: '78%', size: 2, dur: '15s', delay: '-3s' },
    { left: '86%', top: '60%', size: 3, dur: '16s', delay: '-8s' },
    { left: '92%', top: '84%', size: 2, dur: '14s', delay: '-6s' },
    { left: '49%', top: '38%', size: 2, dur: '20s', delay: '-12s' },
];

export default function AmbientBackdrop() {
    const spotlightRef = useRef(null);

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
            {/* Architectural faint diagonal couture hairline mesh centered in upper runway */}
            <div
                className="absolute inset-0"
                style={{
                    backgroundImage:
                        'repeating-linear-gradient(135deg, rgba(231, 200, 136, 0.04) 0px, rgba(231, 200, 136, 0.04) 1px, transparent 1px, transparent 68px)',
                    maskImage: 'radial-gradient(ellipse 80% 70% at 50% 24%, black 10%, transparent 82%)',
                    WebkitMaskImage:
                        'radial-gradient(ellipse 80% 70% at 50% 24%, black 10%, transparent 82%)',
                }}
            />

            {/* Drifting Champagne Gold Silk Aurora (pure smooth gradient — zero blur filters) */}
            <div
                className="ltj-aurora-a absolute -top-28 -left-24 w-[980px] h-[640px]"
                style={{
                    background:
                        'radial-gradient(54% 52% at 48% 42%, rgba(231, 200, 136, 0.22) 0%, rgba(184, 138, 66, 0.09) 46%, transparent 74%)',
                }}
            />

            {/* Counter-drifting Imperial Emerald & Bronze Runway Aurora */}
            <div
                className="ltj-aurora-b absolute -bottom-36 -right-24 w-[920px] h-[680px]"
                style={{
                    background:
                        'radial-gradient(52% 50% at 52% 54%, rgba(16, 185, 129, 0.14) 0%, rgba(12, 74, 54, 0.18) 44%, transparent 75%)',
                }}
            />

            {/* Warm Copper-Rose Lower Accent Wash */}
            <div
                className="absolute bottom-[-18%] left-[-10%] w-[640px] h-[520px]"
                style={{
                    background:
                        'radial-gradient(50% 50% at 50% 50%, rgba(180, 114, 82, 0.10) 0%, transparent 72%)',
                }}
            />

            {/* Cursor-Responsive Atelier Spotlight */}
            <div
                ref={spotlightRef}
                className="absolute inset-0"
                style={{
                    background:
                        'radial-gradient(580px circle at var(--amb-x, 50%) var(--amb-y, 26%), rgba(231, 200, 136, 0.11) 0%, rgba(231, 200, 136, 0.03) 42%, transparent 70%)',
                }}
            />

            {/* Rising Champagne Dust Motes */}
            {GOLD_MOTES.map((mote, idx) => (
                <span
                    key={idx}
                    className="ltj-mote absolute rounded-full bg-[#F3DAA3]"
                    style={{
                        left: mote.left,
                        top: mote.top,
                        width: `${mote.size}px`,
                        height: `${mote.size}px`,
                        '--mote-dur': mote.dur,
                        animationDelay: mote.delay,
                        boxShadow: '0 0 8px rgba(231, 200, 136, 0.65)',
                    }}
                />
            ))}
        </div>
    );
}
