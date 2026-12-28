import { useEffect, useRef, useState } from 'react';

export default function AnimatedCounter({
    value = 0,
    decimals = 0,
    prefix = '',
    suffix = '',
    durationMs = 680,
}) {
    const target = Number(value) || 0;
    const [displayValue, setDisplayValue] = useState(target);
    const hasAnimatedRef = useRef(false);
    const prevValueRef = useRef(0);

    useEffect(() => {
        if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setDisplayValue(target);
            prevValueRef.current = target;
            return undefined;
        }

        const startVal = hasAnimatedRef.current ? prevValueRef.current : 0;
        hasAnimatedRef.current = true;
        prevValueRef.current = target;

        if (startVal === target) {
            setDisplayValue(target);
            return undefined;
        }

        let rafId = 0;
        const startTime = performance.now();

        const step = (now) => {
            const elapsed = now - startTime;
            const t = Math.min(1, elapsed / durationMs);
            const eased = 1 - Math.pow(1 - t, 3);
            const current = startVal + (target - startVal) * eased;

            setDisplayValue(current);

            if (t < 1) {
                rafId = requestAnimationFrame(step);
            } else {
                setDisplayValue(target);
            }
        };

        rafId = requestAnimationFrame(step);
        return () => cancelAnimationFrame(rafId);
    }, [target, durationMs]);

    const formatted =
        decimals > 0
            ? Number(displayValue).toLocaleString(undefined, {
                  minimumFractionDigits: decimals,
                  maximumFractionDigits: decimals,
              })
            : Math.round(displayValue).toLocaleString();

    return (
        <span className="tabular-nums">
            {prefix}
            {formatted}
            {suffix}
        </span>
    );
}
