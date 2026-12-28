import { useEffect, useRef, useState } from 'react';

export default function MotionReveal({ children, delayMs = 0, className = '', yOffset = 16 }) {
    const ref = useRef(null);
    const [phase, setPhase] = useState('hidden');

    useEffect(() => {
        if (typeof window === 'undefined') {
            setPhase('settled');
            return undefined;
        }

        if (
            window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
            typeof IntersectionObserver === 'undefined'
        ) {
            setPhase('settled');
            return undefined;
        }

        const el = ref.current;
        if (!el) {
            setPhase('settled');
            return undefined;
        }

        let settleTimer = 0;
        const startReveal = () => {
            setPhase('visible');
            settleTimer = setTimeout(() => setPhase('settled'), 620 + delayMs);
        };

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        startReveal();
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.05, rootMargin: '0px 0px -16px 0px' }
        );

        observer.observe(el);
        return () => {
            observer.disconnect();
            if (settleTimer) {
                clearTimeout(settleTimer);
            }
        };
    }, [delayMs]);

    const style =
        phase === 'settled'
            ? undefined
            : {
                  transition:
                      'opacity 540ms cubic-bezier(0.22, 1, 0.36, 1), transform 540ms cubic-bezier(0.22, 1, 0.36, 1)',
                  transitionDelay: phase === 'visible' ? `${delayMs}ms` : '0ms',
                  opacity: phase === 'visible' ? 1 : 0,
                  transform: phase === 'visible' ? 'translateY(0px)' : `translateY(${yOffset}px)`,
              };

    return (
        <div ref={ref} style={style} className={className}>
            {children}
        </div>
    );
}
