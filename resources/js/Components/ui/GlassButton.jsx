import { Link } from '@inertiajs/react';

const VARIANTS = {
    primary: 'ltj-btn-primary ltj-btn-sheen',
    gold: 'ltj-btn-primary ltj-btn-sheen',
    crimson: 'ltj-btn-crimson ltj-btn-sheen',
    bronze: 'ltj-btn-bronze ltj-btn-sheen',
    ivory: 'ltj-btn-ivory ltj-btn-sheen',
    glass: 'ltj-btn-glass',
    emerald: 'ltj-btn-emerald ltj-btn-sheen',
    danger: 'ltj-badge-rose hover:brightness-95',
};

const SIZES = {
    sm: 'px-3.5 py-1.5 text-[11px]',
    md: 'px-5 py-2.5 text-xs',
    lg: 'px-7 py-3.5 text-xs',
};

export default function GlassButton({
    href,
    variant = 'primary',
    size = 'md',
    rounded = 'full',
    className = '',
    children,
    ...props
}) {
    const variantCls = VARIANTS[variant] || VARIANTS.primary;
    const sizeCls = SIZES[size] || SIZES.md;
    const radiusCls = rounded === 'xl' ? 'rounded-xl' : 'rounded-full';
    const baseCls = `group/btn inline-flex items-center justify-center gap-2 font-medium uppercase tracking-[0.14em] ${radiusCls} ${sizeCls} ${variantCls} active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${className}`;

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
