import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsapSetup';

export default function MotionReveal({ children, delayMs = 0, className = '', yOffset = 20 }) {
    const ref = useRef(null);

    useGSAP(
        () => {
            if (!ref.current || prefersReducedMotion()) {
                return;
            }

            gsap.fromTo(
                ref.current,
                { autoAlpha: 0, y: yOffset },
                {
                    autoAlpha: 1,
                    y: 0,
                    duration: 0.72,
                    delay: delayMs / 1000,
                    ease: 'power3.out',
                    clearProps: 'transform,opacity,visibility',
                    scrollTrigger: {
                        trigger: ref.current,
                        start: 'top 92%',
                        once: true,
                    },
                }
            );
        },
        { scope: ref, dependencies: [delayMs, yOffset] }
    );

    return (
        <div ref={ref} className={className}>
            {children}
        </div>
    );
}
