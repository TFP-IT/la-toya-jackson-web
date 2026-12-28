import { useRef } from 'react';

const VARIANT_CLASSES = {
    default: 'ltj-glass-panel',
    elevated: 'ltj-glass-elevated',
    prestige: 'ltj-glass-prestige',
    dark: 'ltj-glass-dark',
    emerald: 'ltj-glass-emerald',
    well: 'ltj-glass-well',
};

export default function GlassCard({
    children,
    variant = 'default',
    tilt = false,
    tiltStrength = 'normal',
    interactive = false,
    className = '',
    as: Component = 'div',
    ...props
}) {
    const cardRef = useRef(null);
    const leaveTimerRef = useRef(0);

    const maxTilt = tiltStrength === 'high' ? 8.2 : 4.0;

    const handleMouseMove = (e) => {
        if (typeof window === 'undefined') {
            return;
        }
        if (
            window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
            window.matchMedia('(hover: none)').matches
        ) {
            return;
        }

        const el = cardRef.current;
        if (!el) {
            return;
        }

        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) {
            return;
        }

        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;

        el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
        el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);

        if (!tilt) {
            return;
        }

        if (leaveTimerRef.current) {
            clearTimeout(leaveTimerRef.current);
            leaveTimerRef.current = 0;
        }

        const rotateY = (x - 0.5) * maxTilt;
        const rotateX = (0.5 - y) * maxTilt;
        el.style.transform = `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`;
    };

    const handleMouseLeave = () => {
        const el = cardRef.current;
        if (!el || !tilt) {
            return;
        }
        el.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) translateY(0px)';
        leaveTimerRef.current = setTimeout(() => {
            if (cardRef.current) {
                cardRef.current.style.transform = '';
            }
        }, 250);
    };

    const surfaceClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.default;
    const interactiveClass = interactive
        ? 'transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-[#E7C888]/45'
        : 'transition-[transform,border-color,box-shadow] duration-300';
    const sheenCls = variant === 'dark' ? 'ltj-card-specular-dark' : 'ltj-card-specular';

    return (
        <Component
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={
                tilt
                    ? {
                          transition:
                              'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), border-color 240ms ease, box-shadow 240ms ease',
                      }
                    : undefined
            }
            className={`ltj-card-surface relative overflow-hidden rounded-2xl ${surfaceClass} ${interactiveClass} ${className}`}
            {...props}
        >
            <div className={`pointer-events-none absolute inset-0 ${sheenCls}`} aria-hidden="true" />
            <div className="relative z-10 h-full">{children}</div>
        </Component>
    );
}
