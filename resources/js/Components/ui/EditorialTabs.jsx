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
            className={`flex flex-wrap items-center gap-6 border-b border-[#383115]/15 ${className}`}
        >
            {items.map((item) => {
                const isActive = item.key === activeKey;
                const Icon = item.icon || null;
                const cls = `inline-flex items-center gap-2 pb-3 -mb-px border-b-2 text-xs uppercase tracking-[0.15em] transition whitespace-nowrap ${
                    isActive
                        ? 'border-[#383115] ltj-ink font-semibold'
                        : 'border-transparent ltj-muted hover:ltj-ink'
                }`;

                const inner = (
                    <>
                        {Icon && <Icon className="w-3.5 h-3.5" />}
                        <span>{item.label}</span>
                        {item.count !== undefined && (
                            <span className="px-1.5 py-0.5 rounded-sm bg-[#383115]/8 text-[10px] ltj-ink tabular-nums">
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
