import { useEffect, useRef } from 'react';

export default function AmbientBackdrop() {
    const topGlowRef = useRef(null);
    const bottomGlowRef = useRef(null);

    useEffect(() => {
        if (
            typeof window === 'undefined' ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return undefined;
        }

        let rafId = 0;
        const updateParallax = () => {
            const y = Math.min(window.scrollY || 0, 1200);
            if (topGlowRef.current) {
                topGlowRef.current.style.transform = `translate3d(-50%, ${(y * 0.08).toFixed(1)}px, 0)`;
            }
            if (bottomGlowRef.current) {
                bottomGlowRef.current.style.transform = `translate3d(${(-y * 0.03).toFixed(1)}px, ${(-y * 0.06).toFixed(1)}px, 0)`;
            }
            rafId = 0;
        };

        const onScroll = () => {
            if (!rafId) {
                rafId = requestAnimationFrame(updateParallax);
            }
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', onScroll);
            if (rafId) {
                cancelAnimationFrame(rafId);
            }
        };
    }, []);

    return (
        <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
            <div
                ref={topGlowRef}
                className="absolute -top-48 left-1/2 -translate-x-1/2 w-[1100px] h-[540px] rounded-full blur-3xl opacity-75 will-change-transform"
                style={{
                    background:
                        'radial-gradient(ellipse at center, rgba(225, 216, 200, 0.58) 0%, rgba(237, 234, 226, 0.25) 55%, transparent 78%)',
                }}
            />

            <div
                ref={bottomGlowRef}
                className="absolute -bottom-32 -right-32 w-[680px] h-[520px] rounded-full blur-3xl opacity-65 will-change-transform"
                style={{
                    background:
                        'radial-gradient(circle, rgba(223, 228, 234, 0.45) 0%, rgba(237, 234, 226, 0.15) 58%, transparent 78%)',
                }}
            />
        </div>
    );
}
