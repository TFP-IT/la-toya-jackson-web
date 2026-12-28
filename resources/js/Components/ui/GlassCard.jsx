import { useRef, useState } from 'react';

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

        const rotateY = (x - 0.5) * 4.2;
        const rotateX = (0.5 - y) * 4.2;

        setTransformStyle({
            transform: `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-2px)`,
        });
    };

    const handleMouseLeave = () => {
        if (!tilt) {
            return;
        }
        setTransformStyle({
            transform: 'perspective(1200px) rotateX(0deg) rotateY(0deg) translateY(0px)',
        });
    };

    const surfaceClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.default;
    const interactiveClass = interactive
        ? 'transition duration-300 hover:-translate-y-1 hover:border-[#8C6A3D]/40'
        : 'transition-colors duration-300';

    return (
        <Component
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={
                tilt
                    ? {
                          transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease',
                          ...transformStyle,
                      }
                    : undefined
            }
            className={`relative overflow-hidden rounded-2xl ${surfaceClass} ${interactiveClass} ${className}`}
            {...props}
        >
            <div className="relative z-10 h-full">{children}</div>
        </Component>
    );
}
