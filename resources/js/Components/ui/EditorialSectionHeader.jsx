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
            className={`flex flex-wrap items-baseline justify-between gap-4 ${className}`}
        >
            <div>
                <h2 className="font-serif text-4xl sm:text-5xl ltj-ink">{title}</h2>
                {subtitle && <p className="text-base ltj-muted mt-2 max-w-[60ch]">{subtitle}</p>}
            </div>

            {action ? (
                <div className="shrink-0">{action}</div>
            ) : href && actionLabel ? (
                <Link
                    href={href}
                    className="text-base text-cobalt font-medium inline-flex items-center gap-1 hover:underline underline-offset-4 shrink-0"
                >
                    {actionLabel} <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
            ) : meta ? (
                <span className="text-base ltj-muted tabular-nums shrink-0">{meta}</span>
            ) : null}
        </div>
    );
}
