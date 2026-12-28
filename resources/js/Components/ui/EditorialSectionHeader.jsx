import { Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';

export default function EditorialSectionHeader({
    title,
    subtitle = null,
    meta = null,
    href = null,
    actionLabel = null,
    action = null,
    className = '',
}) {
    return (
        <div
            className={`flex flex-wrap items-baseline justify-between gap-4 border-b border-[#383115]/15 pb-3 ${className}`}
        >
            <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-normal ltj-ink">{title}</h2>
                {subtitle && <p className="text-xs ltj-muted mt-1">{subtitle}</p>}
            </div>

            {action ? (
                <div className="shrink-0">{action}</div>
            ) : href && actionLabel ? (
                <Link
                    href={href}
                    className="text-xs ltj-ink font-medium underline underline-offset-4 inline-flex items-center gap-1 hover:opacity-75 transition shrink-0"
                >
                    {actionLabel} <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
            ) : meta ? (
                <span className="text-xs ltj-muted tabular-nums shrink-0">{meta}</span>
            ) : null}
        </div>
    );
}
