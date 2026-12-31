import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/lib/gsapSetup';

/** A band of giant words that leans and speeds up with the scroll. */
export default function Marquee({ words, className = '', reverse = false }) {
    const wrapRef = useRef(null);
    const trackRef = useRef(null);

    useEffect(() => {
        if (prefersReducedMotion()) {
            return undefined;
        }
        let frame = 0;
        let x = 0;
        let lastScroll = window.scrollY;
        let speed = 0;
        let last = performance.now();

        const tick = (now) => {
            const step = Math.min(0.05, (now - last) / 1000);
            last = now;
            const scrolled = window.scrollY - lastScroll;
            lastScroll = window.scrollY;
            speed += (Math.max(-60, Math.min(60, scrolled)) - speed) * 0.12;
            const half = trackRef.current.scrollWidth / 2;
            x = (x + 70 * step + Math.abs(speed) * 0.9) % half;
            trackRef.current.style.transform = `translate3d(${reverse ? x - half : -x}px,0,0) skewX(${(-speed * 0.35).toFixed(2)}deg)`;
            frame = requestAnimationFrame(tick);
        };
        const sight = new IntersectionObserver(([entry]) => {
            cancelAnimationFrame(frame);
            if (entry.isIntersecting) {
                last = performance.now();
                lastScroll = window.scrollY;
                frame = requestAnimationFrame(tick);
            }
        });
        sight.observe(wrapRef.current);
        return () => {
            cancelAnimationFrame(frame);
            sight.disconnect();
        };
    }, [reverse]);

    const run = [...words, ...words, ...words];
    return (
        <div ref={wrapRef} className={`overflow-hidden ${className}`} aria-hidden="true">
            <div ref={trackRef} className="flex w-max will-change-transform">
                {[0, 1].map((copy) => (
                    <span key={copy} className="flex shrink-0">
                        {run.map((word, index) => (
                            <span key={index} className="font-serif text-[clamp(2.5rem,7vw,6.5rem)] !leading-none whitespace-nowrap pr-[0.35em] flex items-center gap-[0.35em]">
                                {word}
                                <span className="ltj-flower w-[0.55em] h-[0.55em] bg-current" />
                            </span>
                        ))}
                    </span>
                ))}
            </div>
        </div>
    );
}
