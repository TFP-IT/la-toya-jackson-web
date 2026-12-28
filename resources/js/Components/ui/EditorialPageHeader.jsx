export default function EditorialPageHeader({ eyebrow, title, subtitle, actions, className = '' }) {
    return (
        <header
            className={`flex flex-wrap items-end justify-between gap-6 border-b border-[#383115]/15 pb-6 mb-10 ${className}`}
        >
            <div className="max-w-2xl">
                {eyebrow && (
                    <div className="text-[11px] uppercase tracking-[0.2em] ltj-gold-ink font-medium mb-2">
                        {eyebrow}
                    </div>
                )}
                <h1 className="font-serif text-4xl md:text-5xl font-normal tracking-tight ltj-ink leading-[1.06]">
                    {title}
                </h1>
                {subtitle && (
                    <p className="mt-3 text-sm ltj-muted leading-relaxed">
                        {subtitle}
                    </p>
                )}
            </div>

            {actions && (
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                    {actions}
                </div>
            )}
        </header>
    );
}
