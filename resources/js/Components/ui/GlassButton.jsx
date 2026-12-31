import { Link } from '@inertiajs/react';

const VARIANTS = {
    primary: 'ltj-btn-primary',
    gold: 'ltj-btn-primary',
    crimson: 'ltj-btn-crimson',
    bronze: 'ltj-btn-bronze',
    ivory: 'ltj-btn-ivory',
    glass: 'ltj-btn-glass',
    emerald: 'ltj-btn-emerald',
    danger: 'ltj-badge-rose hover:brightness-95',
};

const SIZES = {
    sm: 'px-4 min-h-10 text-sm',
    md: 'px-5 min-h-11 text-base',
    lg: 'px-7 min-h-13 text-base',
};

export default function GlassButton({
    href,
    variant = 'primary',
    size = 'md',
    className = '',
    children,
    ...props
}) {
    const variantCls = VARIANTS[variant] || VARIANTS.primary;
    const sizeCls = SIZES[size] || SIZES.md;
    const baseCls = `group/btn inline-flex items-center justify-center gap-2 font-medium  rounded-full ${sizeCls} ${variantCls} disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors ${className}`;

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
