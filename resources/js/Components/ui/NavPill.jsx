import { Link } from '@inertiajs/react';
import { useLayoutEffect, useRef, useState } from 'react';
import { themeFor } from '@/lib/pageTheme';

/** Main links with one coloured pill that slides to whatever you point at. */
export default function NavPill({ links, isActive }) {
    const navRef = useRef(null);
    const [pointed, setPointed] = useState(null);
    const [box, setBox] = useState(null);

    const active = links.find((item) => isActive(item.href))?.href || null;
    const current = pointed || active;
    const theme = themeFor(current || '/shop');

    useLayoutEffect(() => {
        const place = () => {
            const link = navRef.current?.querySelector(`a[href="${current}"]`);
            setBox(link ? { left: link.offsetLeft, width: link.offsetWidth } : null);
        };
        place();
        document.fonts?.ready.then(place);
        window.addEventListener('resize', place);
        return () => window.removeEventListener('resize', place);
    }, [current]);

    return (
        <nav
            ref={navRef}
            className="relative hidden xl:flex items-center"
            aria-label="Main"
            onPointerLeave={() => setPointed(null)}
            onBlur={() => setPointed(null)}
        >
            <span
                aria-hidden="true"
                className="absolute left-0 inset-y-0 rounded-full transition-all duration-400 ease-[cubic-bezier(0.3,1.3,0.5,1)]"
                style={{
                    width: box?.width || 0,
                    transform: `translateX(${box?.left || 0}px)`,
                    opacity: box ? 1 : 0,
                    backgroundColor: theme.b,
                }}
            />
            {links.map((item) => (
                <Link
                    key={item.href}
                    href={item.href}
                    onPointerEnter={() => setPointed(item.href)}
                    onFocus={() => setPointed(item.href)}
                    aria-current={isActive(item.href) ? 'page' : undefined}
                    className="relative inline-flex items-center h-11 px-4 rounded-full text-base font-medium transition-colors duration-200"
                    style={{ color: current === item.href && box ? theme.ink : '#FFFFFF' }}
                >
                    {item.label}
                </Link>
            ))}
        </nav>
    );
}
