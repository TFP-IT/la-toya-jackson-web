import { Link } from '@inertiajs/react';

export default function EditorialTabs({
    items = [],
    activeKey,
    onChange = null,
    ariaLabel = 'Section tabs',
    className = '',
}) {
    return (
        <nav
            aria-label={ariaLabel}
            className={`flex flex-wrap items-center gap-2 ${className}`}
        >
            {items.map((item) => {
                const isActive = item.key === activeKey;
                const Icon = item.icon || null;
                const cls = `ltj-chip text-base ${isActive ? 'is-on' : ''}`;

                const inner = (
                    <>
                        {Icon && <Icon className="w-3.5 h-3.5" />}
                        <span>{item.label}</span>
                        {item.count !== undefined && (
                            <span className="text-sm tabular-nums">
                                {item.count}
                            </span>
                        )}
                    </>
                );

                if (item.href && !onChange) {
                    return (
                        <Link key={item.key} href={item.href} className={cls}>
                            {inner}
                        </Link>
                    );
                }

                return (
                    <button
                        key={item.key}
                        type="button"
                        onClick={() => onChange?.(item.key)}
                        className={`${cls} cursor-pointer`}
                    >
                        {inner}
                    </button>
                );
            })}
        </nav>
    );
}
