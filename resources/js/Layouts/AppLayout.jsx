import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowRight, Heart, Home, LayoutGrid, Menu, Scissors, Search, ShoppingBag, User, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { formatCurrency } from '@/lib/formatCurrency';
import { themeFor } from '@/lib/pageTheme';
import SatinWordmark from '@/Components/fx/SatinWordmark';
import NavPill from '@/Components/ui/NavPill';
import { useDepth } from '@/lib/useDepth';
import GlobalSearchModal from '@/Components/shop/GlobalSearchModal';

const NAV_LINKS = [
    { label: 'Shop', href: '/shop' },
    { label: 'Studio', href: '/studio' },
    { label: 'Creators', href: '/creators' },
    { label: 'Auctions', href: '/auctions' },
    { label: 'Exchange', href: '/exchange' },
    { label: 'Community', href: '/community' },
    { label: 'Humanity', href: '/humanity-wall' },
];

const BANDS = ['#FF4F93', '#FFC629', '#25C2CB', '#C60C28'];

let lastPath = null;

export default function AppLayout({ children }) {
    const { url, props } = usePage();
    const { auth, flash, cartCount = 0, wishlistProductIds = [], currency, seo } = props;
    const user = auth?.user;
    const [menuOpen, setMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [bagPop, setBagPop] = useState(false);
    const [justAdded, setJustAdded] = useState(false);
    const [toastHidden, setToastHidden] = useState(false);

    const mainRef = useRef(null);
    useDepth(mainRef);
    const menuRef = useRef(null);
    const menuButtonRef = useRef(null);
    const prevCartRef = useRef(cartCount);

    const availableCurrencies = currency?.available || ['USD', 'EUR', 'GBP'];
    const currentCurrency = currency?.code || 'USD';
    const cleanPath = (url || '').split('?')[0];

    const theme = themeFor(url);
    const [showBands] = useState(() => lastPath !== null && lastPath !== cleanPath);

    // Buying screens have their own fixed button at the bottom of a phone.
    const showTabBar = !/^\/(products|checkout)/.test(cleanPath);

    const isActiveLink = (href) => cleanPath === href || cleanPath.startsWith(`${href}/`);

    useEffect(() => {
        lastPath = cleanPath;
    }, [cleanPath]);

    useEffect(() => {
        if (cartCount > prevCartRef.current) {
            setBagPop(true);
            setJustAdded(true);
            const timer = setTimeout(() => setBagPop(false), 450);
            prevCartRef.current = cartCount;
            return () => clearTimeout(timer);
        }
        prevCartRef.current = cartCount;
        return undefined;
    }, [cartCount]);

    // A success note leaves by itself; an error stays until it is closed.
    useEffect(() => {
        setToastHidden(false);
        if (!flash?.success || flash?.error) {
            return undefined;
        }
        const timer = setTimeout(() => {
            setToastHidden(true);
            setJustAdded(false);
        }, 6000);
        return () => clearTimeout(timer);
    }, [flash]);

    useEffect(() => {
        const openHandler = () => setSearchOpen(true);
        window.addEventListener('ltj:open-search', openHandler);
        return () => window.removeEventListener('ltj:open-search', openHandler);
    }, []);

    useEffect(() => {
        if (!menuOpen) {
            return undefined;
        }
        const menu = menuRef.current;
        const menuButton = menuButtonRef.current;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        menu?.querySelector('button, a')?.focus();

        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                setMenuOpen(false);
                return;
            }
            if (e.key !== 'Tab' || !menu) {
                return;
            }
            const items = [...menu.querySelectorAll('a, button, select')];
            const first = items[0];
            const last = items[items.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', onKeyDown);
            menuButton?.focus();
        };
    }, [menuOpen]);

    const switchCurrency = (nextCode) => {
        if (!nextCode || nextCode === currentCurrency) {
            return;
        }
        router.post('/currency', { currency: nextCode }, { preserveScroll: true });
    };

    const currencySelect = (label) => (
        <select
            aria-label={label}
            value={currentCurrency}
            onChange={(e) => switchCurrency(e.target.value)}
            className="bg-transparent py-2 text-sm text-inherit cursor-pointer"
        >
            {availableCurrencies.map((code) => (
                <option key={code} value={code} className="text-ink bg-white">
                    {code}
                </option>
            ))}
        </select>
    );

    const headerIcon = 'relative inline-flex items-center justify-center w-11 h-11 rounded-full hover:bg-fog cursor-pointer';
    const barIcon =
        'relative inline-flex shrink-0 items-center justify-center w-11 h-11 rounded-full hover:bg-white/15 focus-visible:outline-white cursor-pointer';
    const countBadge =
        'absolute top-0 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-cobalt text-white text-xs leading-none font-semibold flex items-center justify-center tabular-nums';
    const barBadge = countBadge.replace('bg-cobalt text-white', 'bg-[#FFC629] text-ink');
    const accountHref = user ? '/dashboard' : '/login';
    const tabs = [
        { label: 'Home', href: '/', icon: Home, active: cleanPath === '/' || cleanPath === '' },
        { label: 'Shop', href: '/shop', icon: LayoutGrid, active: isActiveLink('/shop') },
        { label: 'Studio', href: '/studio', icon: Scissors, active: isActiveLink('/studio') },
        { label: 'Bag', href: '/cart', icon: ShoppingBag, active: isActiveLink('/cart'), count: cartCount },
        { label: 'You', href: accountHref, icon: User, active: isActiveLink('/dashboard') || isActiveLink('/login') },
    ];

    // White-text themes are too dark to read on ink, so the name borrows pink there.
    const wordmark = theme.ink === '#FFFFFF' ? themeFor('/shop') : theme;
    const footerGroups = [
        {
            title: 'Shop',
            colour: '#FF9AC2',
            links: [
                { label: 'All pieces', href: '/shop' },
                { label: 'Ready-to-wear', href: '/shop?tier=fast' },
                { label: 'Prestige', href: '/shop?tier=prestige' },
                { label: 'Pre-owned', href: '/exchange' },
            ],
        },
        {
            title: 'Take part',
            colour: '#8DEDE6',
            links: [
                { label: 'Studio', href: '/studio' },
                { label: 'Vote', href: '/creators' },
                { label: 'Auctions', href: '/auctions' },
                { label: 'Community', href: '/community' },
            ],
        },
        {
            title: 'You',
            colour: '#FFE372',
            links: [
                { label: user ? 'Account' : 'Sign in', href: accountHref },
                { label: 'Your fit', href: '/profile' },
                { label: 'Garments given', href: '/humanity-wall' },
                ...(user ? [{ label: 'Sign out', href: '/logout', post: true }] : []),
            ],
        },
    ];

    return (
        <div className="min-h-screen flex flex-col relative ltj-ink" style={{ backgroundColor: theme.tint }}>
            {seo && (
                <Head>
                    {seo.description && <meta head-key="description" name="description" content={seo.description} />}
                    {seo.robots && <meta head-key="robots" name="robots" content={seo.robots} />}
                    {seo.canonical && <link head-key="canonical" rel="canonical" href={seo.canonical} />}
                    {seo.title && <meta head-key="og:title" property="og:title" content={seo.title} />}
                    {seo.description && (
                        <meta head-key="og:description" property="og:description" content={seo.description} />
                    )}
                    {seo.ogType && <meta head-key="og:type" property="og:type" content={seo.ogType} />}
                    {seo.canonical && <meta head-key="og:url" property="og:url" content={seo.canonical} />}
                </Head>
            )}

            {/* Changing page: four strips of satin whip up out of the way. */}
            {showBands && (
                <div className="fixed inset-0 z-[90] pointer-events-none grid grid-cols-4 motion-reduce:hidden" aria-hidden="true">
                    {BANDS.map((colour, index) => (
                        <span key={colour} className="ltj-band" style={{ backgroundColor: colour, animationDelay: `${index * 70}ms` }} />
                    ))}
                </div>
            )}
            <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />

            <a
                href="#content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[120] focus:bg-white focus:px-4 focus:py-3 focus:rounded-full"
            >
                Skip to content
            </a>

            <div style={{ backgroundColor: theme.b, color: theme.ink }}>
                <div className="px-6 sm:px-10 h-9 flex items-center justify-between gap-4 text-sm font-medium">
                    <p className="truncate">
                        Free delivery over {formatCurrency(60, currency)}
                        <span className="max-sm:hidden">. Every qualifying order gives a garment.</span>
                    </p>
                    <div className="flex items-center gap-5 shrink-0 max-md:hidden">
                        <Link href="/humanity-wall" className="hover:underline underline-offset-4">See who it helps</Link>
                        {currencySelect('Currency')}
                    </div>
                </div>
            </div>

            {/* A floating bar: the page slides underneath it. */}
            <header className="sticky top-2 z-50 mt-2 mb-2 px-2 sm:px-4 pointer-events-none">
                <div className="pointer-events-auto h-16 rounded-full bg-ink text-white pl-5 sm:pl-7 pr-2.5 flex items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                        <Link href="/" className="font-serif text-2xl sm:text-3xl whitespace-nowrap py-2 text-[#FF9AC2] hover:text-[#FFE372] transition-colors">
                            La Toya Jackson
                        </Link>
                    </div>

                    <NavPill links={NAV_LINKS} isActive={isActiveLink} />

                    <div className="flex-1 flex items-center justify-end gap-0.5">
                        <button
                            type="button"
                            onClick={() => setSearchOpen(true)}
                            className={barIcon}
                            title="Search (Cmd/Ctrl+K)"
                            aria-label="Search catalog"
                        >
                            <Search className="w-5 h-5" />
                        </button>
                        <Link
                            href={user ? '/dashboard?tab=wishlist' : '/login'}
                            className={barIcon}
                            aria-label={`Wishlist, ${wishlistProductIds.length} saved`}
                        >
                            <Heart className="w-5 h-5" />
                            {wishlistProductIds.length > 0 && <span className={barBadge}>{wishlistProductIds.length}</span>}
                        </Link>
                        <Link href={accountHref} className={`${barIcon} max-sm:hidden`} aria-label={user ? 'Your account' : 'Sign in'}>
                            <User className="w-5 h-5" />
                        </Link>
                        <Link
                            href="/cart"
                            className={`h-11 px-4 sm:ml-1.5 rounded-full bg-[#FFC629] text-ink hover:bg-white transition-colors inline-flex items-center gap-2 text-base font-semibold ${
                                showTabBar ? 'max-sm:hidden' : ''
                            }`}
                            aria-label={`Bag, ${cartCount} items`}
                        >
                            <ShoppingBag className="w-5 h-5" />
                            <span className="max-sm:hidden">Bag</span>
                            {cartCount > 0 && <span className={`tabular-nums ${bagPop ? 'ltj-badge-pop' : ''}`}>{cartCount}</span>}
                        </Link>
                        <button
                            ref={menuButtonRef}
                            type="button"
                            onClick={() => setMenuOpen(true)}
                            aria-expanded={menuOpen}
                            aria-label="Open menu"
                            className={`${barIcon} xl:hidden`}
                        >
                            <Menu className="w-6 h-6" />
                        </button>
                    </div>
                </div>
            </header>

            {menuOpen && (
                <div
                    className="fixed inset-0 z-[70] bg-ink/50 ltj-scrim-enter"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setMenuOpen(false);
                        }
                    }}
                >
                    <div
                        ref={menuRef}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Menu"
                        className="ltj-sheet absolute inset-y-0 right-0 w-full max-w-sm bg-white overflow-y-auto flex flex-col p-4 sm:p-6"
                    >
                        <div className="flex items-center justify-between">
                            <span className="font-serif text-xl">Menu</span>
                            <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className={headerIcon}>
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        <nav aria-label="All sections" className="mt-4 flex flex-col gap-1.5">
                            {NAV_LINKS.map((item) => {
                                const room = themeFor(item.href);
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMenuOpen(false)}
                                        aria-current={isActiveLink(item.href) ? 'page' : undefined}
                                        className="group flex items-center justify-between px-5 py-3 rounded-3xl font-serif text-3xl"
                                        style={{ backgroundColor: room.b, color: room.ink }}
                                    >
                                        {item.label}
                                        <ArrowRight className="w-6 h-6 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                                    </Link>
                                );
                            })}
                        </nav>
                        <div className="mt-4 pt-4 border-t border-ink/10 flex flex-col text-base">
                            <Link href={accountHref} className="px-4 py-2.5 rounded-2xl hover:bg-fog">
                                {user ? `Your account, ${Number(user.points_balance || 0).toLocaleString()} points` : 'Sign in'}
                            </Link>
                            <Link href={user ? '/dashboard?tab=wishlist' : '/login'} className="px-4 py-2.5 rounded-2xl hover:bg-fog">
                                Wishlist
                            </Link>
                            {user && (
                                <Link href="/logout" method="post" as="button" className="px-4 py-2.5 rounded-2xl hover:bg-fog text-left cursor-pointer">
                                    Sign out
                                </Link>
                            )}
                            <label className="px-4 py-1 flex items-center justify-between">
                                Currency {currencySelect('Menu currency')}
                            </label>
                        </div>
                    </div>
                </div>
            )}

            {(flash?.success || flash?.error) && !toastHidden && (
                <div role="status" className="fixed z-[60] right-4 left-4 sm:left-auto sm:w-96 top-28 ltj-toast-slide">
                    <div
                        className={`rounded-2xl p-4 pl-5 flex items-center gap-3 text-base shadow-[0_12px_40px_rgba(15,18,24,0.18)] ${
                            flash.error ? 'ltj-badge-rose' : 'bg-ink text-white'
                        }`}
                    >
                        <p className="flex-1">{flash.error || flash.success}</p>
                        {justAdded && !flash.error && (
                            <Link href="/cart" className="font-semibold underline underline-offset-4 shrink-0">
                                View bag
                            </Link>
                        )}
                        <button
                            type="button"
                            onClick={() => setToastHidden(true)}
                            aria-label="Dismiss message"
                            className="w-9 h-9 shrink-0 flex items-center justify-center cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}

            <main ref={mainRef} id="content" className="flex-1 overflow-x-clip ltj-page-enter">
                {children}
            </main>

            <footer className="mt-20 sm:mt-28 mx-2 sm:mx-4 mb-2 sm:mb-4 max-sm:mb-20 bg-[#560A31] text-white rounded-[2.25rem] overflow-hidden">
                <div className="px-6 sm:px-10 pt-12 sm:pt-16 grid xl:grid-cols-[1.25fr_1.75fr] gap-x-16 gap-y-12">
                    <div>
                        <h2 className="font-serif text-[clamp(2.8rem,5vw,5.5rem)] !leading-[0.9] max-w-[9ch]">See you at the next drop</h2>
                        <p className="mt-5 text-lg text-white/80 max-w-[34ch]">
                            New York and Milan. New pieces every 45 days, and a garment given for every qualifying order.
                        </p>
                        <Link
                            href={user ? '/shop?tier=fast' : '/register'}
                            className="mt-7 h-13 px-6 rounded-full bg-[#FFC629] text-ink hover:bg-white transition-colors inline-flex items-center gap-2 text-base font-semibold"
                        >
                            {user ? 'Shop the drop' : 'Create an account'} <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-10">
                        {footerGroups.map((group) => (
                            <nav key={group.title} aria-label={group.title}>
                                <h3 className="font-sans text-base !font-medium !tracking-normal mb-3" style={{ color: group.colour }}>{group.title}</h3>
                                <ul className="space-y-1">
                                    {group.links.map((link) => (
                                        <li key={link.label}>
                                            <Link
                                                href={link.href}
                                                {...(link.post ? { method: 'post', as: 'button' } : {})}
                                                className="ltj-foot-link inline-block py-1.5 font-serif text-2xl sm:text-[1.75rem] !leading-tight text-left cursor-pointer"
                                                style={{ '--ltj-hover': group.colour }}
                                            >
                                                {link.label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </nav>
                        ))}
                    </div>
                </div>

                <div className="mt-12 sm:mt-16 px-3 sm:px-6">
                    <SatinWordmark text="La Toya Jackson" a={wordmark.a} b={wordmark.b} />
                </div>

                <div className="px-6 sm:px-10 pt-4 pb-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 text-sm text-white/75">
                        <span>© {new Date().getFullYear()} La Toya Jackson</span>
                        <span>
                            Portraits:{' '}
                            <a href="https://commons.wikimedia.org/wiki/File:La_Toya_Jackson_cropped.jpg" className="underline underline-offset-4">Greg Hernandez</a>,{' '}
                            <a href="https://creativecommons.org/licenses/by/2.0/" className="underline underline-offset-4">CC BY 2.0</a>;{' '}
                            <a href="https://commons.wikimedia.org/wiki/File:La_toya_jackson_2018_1.jpg" className="underline underline-offset-4">German Comic Con</a>,{' '}
                            <a href="https://creativecommons.org/licenses/by/3.0/" className="underline underline-offset-4">CC BY 3.0</a>. Resized.
                        </span>
                        <div className="flex items-center gap-6">
                            <a href="/admin/dashboard" className="hover:underline underline-offset-4">Admin portal</a>
                            {currencySelect('Footer currency')}
                        </div>
                </div>
            </footer>

            {showTabBar && (
                <nav
                    aria-label="Quick navigation"
                    className="sm:hidden fixed inset-x-0 bottom-0 z-40 bg-white/97 border-t border-ink/10 grid grid-cols-5 pb-[env(safe-area-inset-bottom)]"
                >
                    {tabs.map((tab) => (
                        <Link
                            key={tab.label}
                            href={tab.href}
                            aria-current={tab.active ? 'page' : undefined}
                            className={`relative h-16 flex flex-col items-center justify-center gap-1 text-xs ${
                                tab.active ? 'text-cobalt font-semibold' : 'text-muted'
                            }`}
                        >
                            <span className="relative">
                                <tab.icon className="w-5 h-5" aria-hidden="true" />
                                {tab.count > 0 && <span className={`${countBadge} !-top-2 !-right-3`}>{tab.count}</span>}
                            </span>
                            {tab.label}
                        </Link>
                    ))}
                </nav>
            )}
        </div>
    );
}
