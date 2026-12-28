import { useEffect, useRef, useState } from 'react';

export default function MotionReveal({ children, delayMs = 0, className = '', yOffset = 16 }) {
    const ref = useRef(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') {
            setVisible(true);
            return undefined;
        }

        if (
            window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
            typeof IntersectionObserver === 'undefined'
        ) {
            setVisible(true);
            return undefined;
        }

        const el = ref.current;
        if (!el) {
            setVisible(true);
            return undefined;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setVisible(true);
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            style={{
                transition:
                    'opacity 560ms cubic-bezier(0.22, 1, 0.36, 1), transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
                transitionDelay: visible ? `${delayMs}ms` : '0ms',
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0px)' : `translateY(${yOffset}px)`,
            }}
            className={className}
        >
            {children}
        </div>
    );
}
