import { Link } from '@inertiajs/react';

const VARIANTS = {
    gold: 'ltj-btn-gold',
    ivory: 'ltj-btn-ivory',
    glass: 'ltj-btn-glass',
    emerald: 'ltj-btn-emerald',
    danger: 'border border-rose-500/40 bg-rose-500/10 text-rose-200 hover:bg-rose-500/20',
};

const SIZES = {
    sm: 'px-3.5 py-1.5 text-[11px]',
    md: 'px-5 py-2.5 text-xs',
    lg: 'px-7 py-3.5 text-xs',
};

export default function GlassButton({
    href,
    variant = 'gold',
    size = 'md',
    rounded = 'full',
    className = '',
    children,
    ...props
}) {
    const variantCls = VARIANTS[variant] || VARIANTS.gold;
    const sizeCls = SIZES[size] || SIZES.md;
    const radiusCls = rounded === 'xl' ? 'rounded-xl' : 'rounded-full';
    const baseCls = `inline-flex items-center justify-center gap-2 font-semibold uppercase tracking-[0.16em] ${radiusCls} ${sizeCls} ${variantCls} disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer ${className}`;

    if (href) {
        return (
            <Link href={href} className={baseCls} {...props}>
                {children}
            </Link>
        );
    }

    return (
        <button className={baseCls} {...props}>
            {children}
        </button>
    );
}
