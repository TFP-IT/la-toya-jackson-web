import { useRef, useState } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsapSetup';

export default function AnimatedCounter({
    value = 0,
    decimals = 0,
    prefix = '',
    suffix = '',
    durationMs = 760,
}) {
    const target = Number(value) || 0;
    const [displayValue, setDisplayValue] = useState(target);
    const elRef = useRef(null);
    const prevValueRef = useRef(0);
    const hasAnimatedRef = useRef(false);

    useGSAP(
        () => {
            if (prefersReducedMotion() || !elRef.current) {
                setDisplayValue(target);
                prevValueRef.current = target;
                return;
            }

            const startVal = hasAnimatedRef.current ? prevValueRef.current : 0;
            hasAnimatedRef.current = true;
            prevValueRef.current = target;

            if (startVal === target) {
                setDisplayValue(target);
                return;
            }

            const tracker = { val: startVal };
            gsap.to(tracker, {
                val: target,
                duration: durationMs / 1000,
                ease: 'power3.out',
                scrollTrigger: {
                    trigger: elRef.current,
                    start: 'top 96%',
                    once: true,
                },
                onUpdate: () => setDisplayValue(tracker.val),
                onComplete: () => setDisplayValue(target),
            });
        },
        { scope: elRef, dependencies: [target, durationMs] }
    );

    const formatted =
        decimals > 0
            ? Number(displayValue).toLocaleString(undefined, {
                  minimumFractionDigits: decimals,
                  maximumFractionDigits: decimals,
              })
            : Math.round(displayValue).toLocaleString();

    return (
        <span ref={elRef} className="tabular-nums">
            {prefix}
            {formatted}
            {suffix}
        </span>
    );
}
