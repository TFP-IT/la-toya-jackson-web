import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsapSetup';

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
    const quickTiltRef = useRef(null);

    const maxTilt = tiltStrength === 'high' ? 8.5 : 4.2;

    useGSAP(
        () => {
            if (
                !tilt ||
                !cardRef.current ||
                prefersReducedMotion() ||
                (typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches)
            ) {
                quickTiltRef.current = null;
                return;
            }

            gsap.set(cardRef.current, { transformPerspective: 1200 });
            quickTiltRef.current = {
                rx: gsap.quickTo(cardRef.current, 'rotationX', { duration: 0.35, ease: 'power3.out' }),
                ry: gsap.quickTo(cardRef.current, 'rotationY', { duration: 0.35, ease: 'power3.out' }),
                y: gsap.quickTo(cardRef.current, 'y', { duration: 0.35, ease: 'power3.out' }),
            };
        },
        { scope: cardRef, dependencies: [tilt, tiltStrength] }
    );

    const handleMouseMove = (e) => {
        if (
            typeof window === 'undefined' ||
            prefersReducedMotion() ||
            window.matchMedia('(hover: none)').matches
        ) {
            return;
        }

        const el = cardRef.current;
        if (!el) return;

        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;

        el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
        el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);

        if (tilt && quickTiltRef.current) {
            quickTiltRef.current.ry((x - 0.5) * maxTilt);
            quickTiltRef.current.rx((0.5 - y) * maxTilt);
            quickTiltRef.current.y(-3);
        }
    };

    const handleMouseLeave = () => {
        if (!tilt || !cardRef.current) return;
        gsap.to(cardRef.current, {
            rotationX: 0,
            rotationY: 0,
            y: 0,
            duration: 0.42,
            ease: 'power3.out',
            clearProps: 'transform',
        });
    };

    const surfaceClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.default;
    const interactiveClass = interactive
        ? 'transition-[border-color,box-shadow] duration-300 hover:border-[#C99838]/55'
        : 'transition-[border-color,box-shadow] duration-300';
    const sheenCls = variant === 'dark' ? 'ltj-card-specular-dark' : 'ltj-card-specular';

    return (
        <Component
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className={`ltj-card-surface relative overflow-hidden rounded-2xl ${surfaceClass} ${interactiveClass} ${className}`}
            {...props}
        >
            <div className={`pointer-events-none absolute inset-0 ${sheenCls}`} aria-hidden="true" />
            <div className="relative z-10 h-full">{children}</div>
        </Component>
    );
}
