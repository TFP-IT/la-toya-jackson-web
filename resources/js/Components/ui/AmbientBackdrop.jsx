import { useEffect, useRef } from 'react';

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

function createNodes(width, height) {
    const count = width < 768 ? 20 : 34;
    const tones = ['231, 200, 136', '245, 239, 230', '52, 211, 153'];

    return Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.34 - 0.08,
        radius: idx % 5 === 0 ? 2.4 : 1.5,
        tone: tones[idx % 7 === 0 ? 2 : idx % 3 === 0 ? 1 : 0],
    }));
}

function drawSilkWaves(ctx, width, height, timeSec, pointer, scrollY) {
    const waves = [
        {
            baseY: height * 0.36,
            amp: 46,
            freq: 0.0031,
            speed: 0.65,
            stroke: 'rgba(231, 200, 136, 0.24)',
            lineWidth: 1.4,
        },
        {
            baseY: height * 0.44,
            amp: 58,
            freq: 0.0024,
            speed: -0.48,
            stroke: 'rgba(244, 220, 167, 0.14)',
            lineWidth: 1.0,
        },
        {
            baseY: height * 0.68,
            amp: 42,
            freq: 0.0028,
            speed: 0.52,
            stroke: 'rgba(52, 211, 153, 0.16)',
            lineWidth: 1.2,
        },
    ];

    const scrollShift = (scrollY % 600) * 0.002;
    const pointerBend = pointer.active ? (pointer.y / Math.max(height, 1) - 0.5) * 28 : 0;

    waves.forEach((wave, index) => {
        ctx.beginPath();
        ctx.strokeStyle = wave.stroke;
        ctx.lineWidth = wave.lineWidth;

        const step = 18;
        for (let x = 0; x <= width + step; x += step) {
            const wavePhase = x * wave.freq + timeSec * wave.speed + scrollShift * (index + 1);
            const harmonic = Math.sin(wavePhase * 1.7 + index) * (wave.amp * 0.35);
            const y = wave.baseY + Math.sin(wavePhase) * wave.amp + harmonic + pointerBend;

            if (x === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.stroke();
    });
}

function updateAndDrawConstellation(ctx, nodes, width, height, pointer, animate) {
    const linkDist = 148;
    const cursorDist = 195;

    for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i];

        if (animate) {
            node.x += node.vx;
            node.y += node.vy;

            if (pointer.active) {
                const dx = pointer.x - node.x;
                const dy = pointer.y - node.y;
                const distSq = dx * dx + dy * dy;
                if (distSq > 900 && distSq < cursorDist * cursorDist) {
                    const dist = Math.sqrt(distSq);
                    node.x += (dx / dist) * 0.22;
                    node.y += (dy / dist) * 0.22;
                }
            }

            if (node.x < -20) node.x = width + 20;
            if (node.x > width + 20) node.x = -20;
            if (node.y < -20) node.y = height + 20;
            if (node.y > height + 20) node.y = -20;
        }

        // Draw delicate gold silk threads between neighboring particles
        for (let j = i + 1; j < nodes.length; j += 1) {
            const other = nodes[j];
            const dx = other.x - node.x;
            const dy = other.y - node.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < linkDist * linkDist) {
                const alpha = (1 - Math.sqrt(distSq) / linkDist) * 0.24;
                ctx.strokeStyle = `rgba(231, 200, 136, ${alpha.toFixed(3)})`;
                ctx.lineWidth = 0.8;
                ctx.beginPath();
                ctx.moveTo(node.x, node.y);
                ctx.lineTo(other.x, other.y);
                ctx.stroke();
            }
        }

        // Connect cursor cleanly to nearby golden particles on desktop hover
        if (pointer.active) {
            const dx = pointer.x - node.x;
            const dy = pointer.y - node.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < cursorDist * cursorDist) {
                const alpha = (1 - Math.sqrt(distSq) / cursorDist) * 0.36;
                ctx.strokeStyle = `rgba(244, 220, 167, ${alpha.toFixed(3)})`;
                ctx.lineWidth = 0.9;
                ctx.beginPath();
                ctx.moveTo(node.x, node.y);
                ctx.lineTo(pointer.x, pointer.y);
                ctx.stroke();
            }
        }

        // Particle glow halo + crisp core
        ctx.fillStyle = `rgba(${node.tone}, 0.22)`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius * 2.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${node.tone}, 0.88)`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        ctx.fill();
    }
}

export default function AmbientBackdrop() {
    const spotlightRef = useRef(null);
    const canvasRef = useRef(null);

    useEffect(() => {
        if (typeof window === 'undefined') {
            return undefined;
        }

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const touchOnly = window.matchMedia('(hover: none)').matches;
        const canvas = canvasRef.current;
        const ctx = canvas ? canvas.getContext('2d') : null;

        let width = window.innerWidth || 1280;
        let height = window.innerHeight || 800;
        let nodes = createNodes(width, height);
        const pointer = { x: width * 0.5, y: height * 0.28, active: false };
        let rafId = 0;

        const sizeCanvas = () => {
            if (!canvas || !ctx) return;
            width = window.innerWidth || 1280;
            height = window.innerHeight || 800;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            nodes = createNodes(width, height);
        };

        const renderFrame = (nowMs, animate) => {
            if (!ctx) return;
            ctx.clearRect(0, 0, width, height);
            drawSilkWaves(ctx, width, height, nowMs * 0.001, pointer, window.scrollY || 0);
            updateAndDrawConstellation(ctx, nodes, width, height, pointer, animate);
        };

        sizeCanvas();

        if (reducedMotion) {
            renderFrame(0, false);
            const onStaticResize = () => {
                sizeCanvas();
                renderFrame(0, false);
            };
            window.addEventListener('resize', onStaticResize, { passive: true });
            return () => window.removeEventListener('resize', onStaticResize);
        }

        const loop = (nowMs) => {
            if (!document.hidden) {
                renderFrame(nowMs, true);
            }
            rafId = requestAnimationFrame(loop);
        };

        const onPointerMove = (e) => {
            if (touchOnly) return;
            pointer.x = e.clientX;
            pointer.y = e.clientY;
            pointer.active = true;

            if (spotlightRef.current) {
                const px = ((e.clientX / Math.max(width, 1)) * 100).toFixed(1);
                const py = ((e.clientY / Math.max(height, 1)) * 100).toFixed(1);
                spotlightRef.current.style.setProperty('--amb-x', `${px}%`);
                spotlightRef.current.style.setProperty('--amb-y', `${py}%`);
            }
        };

        const onPointerLeave = () => {
            pointer.active = false;
        };

        const onResize = () => {
            sizeCanvas();
        };

        rafId = requestAnimationFrame(loop);
        window.addEventListener('resize', onResize, { passive: true });
        window.addEventListener('mousemove', onPointerMove, { passive: true });
        document.addEventListener('mouseleave', onPointerLeave, { passive: true });

        return () => {
            if (rafId) cancelAnimationFrame(rafId);
            window.removeEventListener('resize', onResize);
            window.removeEventListener('mousemove', onPointerMove);
            document.removeEventListener('mouseleave', onPointerLeave);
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
                        'radial-gradient(54% 52% at 48% 42%, rgba(231, 200, 136, 0.34) 0%, rgba(184, 138, 66, 0.14) 46%, transparent 74%)',
                }}
            />

            {/* Counter-Drifting Imperial Emerald Runway Aurora */}
            <div
                className="ltj-aurora-b absolute -bottom-32 -right-20 w-[980px] h-[720px]"
                style={{
                    background:
                        'radial-gradient(52% 50% at 52% 54%, rgba(16, 185, 129, 0.24) 0%, rgba(12, 82, 59, 0.22) 45%, transparent 75%)',
                }}
            />

            {/* Warm Copper-Rose Lower Accent Wash */}
            <div
                className="absolute bottom-[-18%] left-[-10%] w-[680px] h-[540px]"
                style={{
                    background:
                        'radial-gradient(50% 50% at 50% 50%, rgba(205, 134, 96, 0.15) 0%, transparent 72%)',
                }}
            />

            {/* Architectural Rotating Champagne Orbital Halos framing upper runway */}
            <div
                className="ltj-orbit-cw hidden md:block absolute -top-16 right-[4%] w-[520px] h-[520px] rounded-full border border-[#E7C888]/18"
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
                        'linear-gradient(90deg, transparent 0%, rgba(244, 220, 167, 0.09) 45%, rgba(255, 255, 255, 0.06) 50%, rgba(231, 200, 136, 0.09) 55%, transparent 100%)',
                }}
            />

            {/* Interactive Live Silk Wave & Golden Constellation Canvas */}
            <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

            {/* Cursor-Responsive Atelier Spotlight */}
            <div
                ref={spotlightRef}
                className="absolute inset-0"
                style={{
                    background:
                        'radial-gradient(620px circle at var(--amb-x, 50%) var(--amb-y, 26%), rgba(231, 200, 136, 0.16) 0%, rgba(231, 200, 136, 0.05) 44%, transparent 72%)',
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
