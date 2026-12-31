import { usePage } from '@inertiajs/react';
import SatinCanvas from '@/Components/fx/SatinCanvas';
import { themeFor } from '@/lib/pageTheme';

/** Page opener: a sheet of live satin in the colour of that part of the site. */
export default function EditorialPageHeader({ eyebrow, title, subtitle, actions, figure = null, className = '' }) {
    const { url } = usePage();
    const theme = themeFor(url);

    return (
        <header
            className={`ltj-fold relative isolate overflow-hidden rounded-[2.25rem] mb-8 sm:mb-12 p-6 sm:p-10 min-h-[15rem] sm:min-h-[21rem] flex flex-col justify-end ${className}`}
            style={{ backgroundColor: theme.a, color: theme.ink }}
        >
            <SatinCanvas a={theme.a} b={theme.b} shine={theme.ink === '#FFFFFF' ? 0.12 : 0.45} className="-z-10" />
            {figure && (
                <img src={figure.src} alt={figure.alt} className="absolute -z-10 max-md:hidden right-[30%] top-6 h-[190%] max-w-none" />
            )}
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
                <div className="min-w-0">
                    <h1 className="ltj-pop font-serif text-[clamp(3rem,8.4vw,8rem)] !leading-[0.86]">{title}</h1>
                    {(subtitle || eyebrow) && <p className="mt-5 text-lg sm:text-xl font-medium max-w-[52ch]">{subtitle || eyebrow}</p>}
                </div>
                {actions && <div className="flex flex-wrap items-center gap-3 shrink-0">{actions}</div>}
            </div>
        </header>
    );
}
