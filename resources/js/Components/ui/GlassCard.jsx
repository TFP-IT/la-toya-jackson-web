import { useRef, useState } from 'react';

const VARIANT_CLASSES = {
    default: 'ltj-glass-panel',
    elevated: 'ltj-glass-elevated',
    prestige: 'ltj-glass-prestige',
    emerald: 'ltj-glass-emerald',
    well: 'ltj-glass-well',
};

export default function GlassCard({
    children,
    variant = 'default',
    tilt = false,
    interactive = false,
    className = '',
    as: Component = 'div',
    ...props
}) {
    const cardRef = useRef(null);
    const [transformStyle, setTransformStyle] = useState(undefined);

    const handleMouseMove = (e) => {
        if (!tilt || typeof window === 'undefined') {
            return;
        }
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.matchMedia('(hover: none)').matches) {
            return;
        }

        const el = cardRef.current;
        if (!el) {
            return;
        }

        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;

        el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
        el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);

        const rotateY = (x - 0.5) * 6.5;
        const rotateX = (0.5 - y) * 6.5;

        setTransformStyle({
            transform: `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(4px)`,
        });
    };

    const handleMouseLeave = () => {
        if (!tilt) {
            return;
        }
        const el = cardRef.current;
        if (el) {
            el.style.setProperty('--mx', '50%');
            el.style.setProperty('--my', '12%');
        }
        setTransformStyle({
            transform: 'perspective(1200px) rotateX(0deg) rotateY(0deg) translateZ(0px)',
        });
    };

    const surfaceClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.default;
    const interactiveClass = interactive
        ? 'transition duration-300 hover:border-[#C8A96E]/45 hover:-translate-y-0.5'
        : 'transition-colors duration-300';

    return (
        <Component
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
                transition: tilt ? 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 240ms ease' : undefined,
                ...transformStyle,
            }}
            className={`relative overflow-hidden rounded-2xl ${surfaceClass} ${interactiveClass} ${className}`}
            {...props}
        >
            {/* Specular light-follow glass catch */}
            <div
                className="pointer-events-none absolute inset-0 ltj-card-sheen opacity-80"
                aria-hidden="true"
            />
            <div className="relative z-10 h-full">{children}</div>
        </Component>
    );
}
