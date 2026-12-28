import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowUpRight, Globe, Heart, HeartHandshake, LogOut, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion, ScrollTrigger, useGSAP } from '@/lib/gsapSetup';
import GlobalSearchModal from '@/Components/shop/GlobalSearchModal';
import AmbientBackdrop from '@/Components/ui/AmbientBackdrop';

export default function AppLayout({ children }) {
    const { url, props } = usePage();
    const { auth, flash, cartCount = 0, wishlistProductIds = [], currency, seo } = props;
    const user = auth?.user;
    const [mobileOpen, setMobileOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [bagPop, setBagPop] = useState(false);

    const progressRef = useRef(null);
    const sliderRef = useRef(null);
    const linkRefs = useRef({});
    const prevCartRef = useRef(cartCount);

    const navLinks = [
        { label: 'Catalog', href: '/shop' },
        { label: 'Studio', href: '/studio' },
        { label: 'Creators', href: '/creators' },
        { label: 'Auctions', href: '/auctions' },
        { label: 'Exchange', href: '/exchange' },
        { label: 'Community', href: '/community' },
        { label: 'Humanity', href: '/humanity-wall' },
    ];

    const availableCurrencies = currency?.available || ['USD', 'EUR', 'GBP'];
    const currentCurrency = currency?.code || 'USD';
    const cleanPath = (url || '').split('?')[0];
    const isBackstageRoute =
        cleanPath.startsWith('/dashboard') ||
        cleanPath.startsWith('/login') ||
        cleanPath.startsWith('/register') ||
        cleanPath.startsWith('/auctions');

    const isActiveLink = useCallback(
        (href) => cleanPath === href || cleanPath.startsWith(`${href}/`),
        [cleanPath]
    );

    const positionSlider = useCallback((targetHref) => {
        const slider = sliderRef.current;
        if (!slider) {
            return;
        }
        const linkEl = targetHref ? linkRefs.current[targetHref] : null;
        if (!linkEl) {
            slider.style.opacity = '0';
            return;
        }
        slider.style.width = `${linkEl.offsetWidth}px`;
        slider.style.transform = `translateX(${linkEl.offsetLeft}px)`;
        slider.style.opacity = '1';
    }, []);

    const syncSliderToActive = useCallback(() => {
        const activeItem = navLinks.find((item) => isActiveLink(item.href));
        positionSlider(activeItem ? activeItem.href : null);
    }, [isActiveLink, positionSlider]);

    useEffect(() => {
        syncSliderToActive();
    }, [syncSliderToActive]);

    useEffect(() => {
        if (typeof window === 'undefined') {
            return undefined;
        }
        const onResize = () => syncSliderToActive();
        window.addEventListener('resize', onResize, { passive: true });
        return () => window.removeEventListener('resize', onResize);
    }, [syncSliderToActive]);

    useEffect(() => {
        if (cartCount > prevCartRef.current) {
            setBagPop(true);
            const timer = setTimeout(() => setBagPop(false), 450);
            prevCartRef.current = cartCount;
            return () => clearTimeout(timer);
        }
        prevCartRef.current = cartCount;
        return undefined;
    }, [cartCount]);

    useGSAP(() => {
        if (typeof window === 'undefined' || !progressRef.current) {
            return;
        }

        const trigger = ScrollTrigger.create({
            start: 0,
            end: 'max',
            onUpdate: (self) => {
                setScrolled(self.scroll() > 24);
                if (progressRef.current) {
                    const pct = prefersReducedMotion() ? 0 : self.progress;
                    progressRef.current.style.transform = `scaleX(${pct.toFixed(4)})`;
                }
            },
        });

        return () => trigger.kill();
    }, [cleanPath]);

    useEffect(() => {
        if (typeof window === 'undefined') {
            return undefined;
        }
        const openHandler = () => setSearchOpen(true);
        window.addEventListener('ltj:open-search', openHandler);
        return () => window.removeEventListener('ltj:open-search', openHandler);
    }, []);

    const switchCurrency = (nextCode) => {
        if (!nextCode || nextCode === currentCurrency) {
            return;
        }
        router.post('/currency', { currency: nextCode }, { preserveScroll: true });
    };

    return (
        <div
            className={`min-h-screen flex flex-col selection:bg-[#D5AA52]/30 relative ${
                isBackstageRoute ? 'ltj-theme-backstage' : ''
            }`}
        >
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

            <AmbientBackdrop mode={isBackstageRoute ? 'backstage' : 'storefront'} />
            <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />

            {/* Top Hairline Scroll Progress Bar */}
            <div className="fixed top-0 left-0 right-0 z-[60] h-[2px] pointer-events-none" aria-hidden="true">
                <div
                    ref={progressRef}
                    className="h-full w-full origin-left bg-gradient-to-r from-[#A87E37] via-[#F4DCA7] to-[#E7C888]"
                    style={{ transform: 'scaleX(0)' }}
                />
            </div>

            {/* Quiet Announcement Bar */}
            <div className="relative z-40 bg-[#2A240E] border-b border-[#E7C888]/20 text-[#D5CCA8]">
                <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-7 flex items-center justify-center sm:justify-between text-[10px] tracking-[0.18em] uppercase">
                    <span className="hidden sm:inline">New York · Milan</span>
                    <span className="text-[#FAF5E4]/90">Season 01 — Every 45 Days</span>
                    <Link
                        href="/humanity-wall"
                        className="hidden md:inline-flex items-center gap-1 text-[#E7C888] hover:text-white transition-colors"
                    >
                        Buy One, Give One <ArrowUpRight className="w-2.5 h-2.5" />
                    </Link>
                </div>
            </div>

            {/* Clean Architectural Navigation Header */}
            <header
                className={`sticky top-0 z-50 w-full text-[#FAF5E4] transition-colors duration-300 ${
                    scrolled ? 'ltj-nav-ribbon ltj-nav-ribbon-scrolled' : 'ltj-nav-ribbon'
                }`}
            >
                <div
                    className={`max-w-[1440px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 xl:gap-8 transition-[height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        scrolled ? 'h-14' : 'h-16'
                    }`}
                >
                    {/* Left Brand Wordmark */}
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(!mobileOpen)}
                            className="lg:hidden p-1.5 text-[#FAF5E4] hover:text-[#E7C888] transition cursor-pointer"
                            aria-label="Toggle Menu"
                        >
                            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                        </button>

                        <Link href="/" className="group flex-shrink-0">
                            <span className="font-serif text-lg sm:text-xl tracking-[0.22em] text-[#FAF5E4] group-hover:text-[#F6E3A6] transition-colors whitespace-nowrap">
                                LA TOYA <span className="text-[#E7C888]">FAST</span>
                            </span>
                        </Link>
                    </div>

                    {/* Center Navigation with Crisp Underline Indicator */}
                    <nav
                        className="hidden lg:flex relative items-center gap-5 xl:gap-7 py-2"
                        onMouseLeave={syncSliderToActive}
                        aria-label="Main Navigation"
                    >
                        <span
                            ref={sliderRef}
                            className="ltj-nav-slider"
                            style={{ width: 0, opacity: 0, transform: 'translateX(0px)' }}
                            aria-hidden="true"
                        />
                        {navLinks.map((item) => {
                            const active = isActiveLink(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    ref={(node) => {
                                        linkRefs.current[item.href] = node;
                                    }}
                                    onMouseEnter={() => positionSlider(item.href)}
                                    onFocus={() => positionSlider(item.href)}
                                    className={`relative z-10 py-1 text-[11px] uppercase tracking-[0.16em] whitespace-nowrap transition-colors duration-200 ${
                                        active
                                            ? 'text-[#FAF5E4] font-medium'
                                            : 'text-[#D5CCA8] hover:text-[#FAF5E4]'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Right Clean Utility Controls */}
                    <div className="flex items-center justify-end gap-3 sm:gap-4 flex-shrink-0">
                        <div className="hidden sm:flex items-center gap-1 text-[10px] text-[#D5CCA8]">
                            <Globe className="w-3.5 h-3.5 text-[#E7C888]/85" />
                            <select
                                aria-label="Currency"
                                value={currentCurrency}
                                onChange={(e) => switchCurrency(e.target.value)}
                                className="bg-transparent text-[10px] font-mono uppercase tracking-wider text-[#FAF5E4] focus:outline-none cursor-pointer"
                            >
                                {availableCurrencies.map((code) => (
                                    <option key={code} value={code}>
                                        {code}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <button
                            type="button"
                            onClick={() => setSearchOpen(true)}
                            className="p-1.5 text-[#D5CCA8] hover:text-[#FAF5E4] transition-colors cursor-pointer"
                            title="Search Catalog (Cmd/Ctrl+K)"
                            aria-label="Search catalog"
                        >
                            <Search className="w-4 h-4" />
                        </button>

                        <Link
                            href={user ? '/dashboard?tab=wishlist' : '/login'}
                            className="hidden sm:inline-flex relative p-1.5 text-[#D5CCA8] hover:text-[#F6E3A6] transition-colors"
                            title="Wishlist"
                            aria-label="Saved wishlist"
                        >
                            <Heart className="w-4 h-4" />
                            {wishlistProductIds.length > 0 && (
                                <span className="absolute -top-0.5 -right-1 min-w-3.5 h-3.5 px-1 rounded-full bg-[#E7C888] text-[#2A240E] text-[9px] font-mono font-bold flex items-center justify-center">
                                    {wishlistProductIds.length}
                                </span>
                            )}
                        </Link>

                        <Link
                            href="/cart"
                            className="relative p-1.5 text-[#FAF5E4] hover:text-[#F6E3A6] transition-colors"
                            title="Shopping Bag"
                            aria-label="Shopping bag"
                        >
                            <ShoppingBag className="w-4 h-4" />
                            {cartCount > 0 && (
                                <span
                                    className={`absolute -top-0.5 -right-1 min-w-3.5 h-3.5 px-1 rounded-full bg-[#F6E3A6] text-[#2A240E] text-[9px] font-mono font-bold flex items-center justify-center ${
                                        bagPop ? 'ltj-badge-pop' : ''
                                    }`}
                                >
                                    {cartCount}
                                </span>
                            )}
                        </Link>

                        <span className="hidden sm:block w-px h-4 bg-[#E7C888]/25" aria-hidden="true" />

                        {user ? (
                            <div className="flex items-center gap-2.5">
                                <Link
                                    href="/dashboard"
                                    className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.14em] text-[#F6E3A6] hover:text-white transition"
                                >
                                    <User className="w-3.5 h-3.5" /> {Number(user.points_balance || 0).toLocaleString()} pts
                                </Link>
                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    className="p-1.5 text-[#D5CCA8] hover:text-white transition cursor-pointer"
                                    title="Sign out"
                                    aria-label="Sign out"
                                >
                                    <LogOut className="w-4 h-4" />
                                </Link>
                            </div>
                        ) : (
                            <Link
                                href="/login"
                                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-sm border border-[#E7C888]/55 text-[10px] font-medium uppercase tracking-[0.18em] text-[#FAF5E4] hover:bg-[#F6E3A6] hover:text-[#2A240E] hover:border-[#F6E3A6] transition"
                            >
                                Sign In
                            </Link>
                        )}
                    </div>
                </div>

                {mobileOpen && (
                    <div className="lg:hidden border-t border-[#E7C888]/25 bg-[#383115] px-5 py-6 space-y-4 ltj-modal-enter shadow-xl">
                        <div className="flex flex-col divide-y divide-[#E7C888]/12">
                            {navLinks.map((item) => {
                                const active = isActiveLink(item.href);
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMobileOpen(false)}
                                        className={`py-3 text-xs uppercase tracking-[0.2em] flex items-center justify-between transition ${
                                            active
                                                ? 'text-[#F6E3A6] font-semibold'
                                                : 'text-[#FAF5E4]/90 hover:text-[#F6E3A6]'
                                        }`}
                                    >
                                        <span>{item.label}</span>
                                        <ArrowUpRight className="w-3.5 h-3.5 opacity-50" />
                                    </Link>
                                );
                            })}
                            {user && (
                                <Link
                                    href="/dashboard"
                                    onClick={() => setMobileOpen(false)}
                                    className="py-3 text-xs uppercase tracking-[0.2em] text-[#F6E3A6] flex items-center justify-between"
                                >
                                    <span>Account ({Number(user.points_balance || 0).toLocaleString()} pts)</span>
                                    <ArrowUpRight className="w-3.5 h-3.5 opacity-60" />
                                </Link>
                            )}
                        </div>

                        <div className="pt-3 border-t border-[#E7C888]/20 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2 text-xs text-[#D5CCA8]">
                                <Globe className="w-3.5 h-3.5 text-[#E7C888]" />
                                <select
                                    aria-label="Mobile Currency"
                                    value={currentCurrency}
                                    onChange={(e) => switchCurrency(e.target.value)}
                                    className="bg-[#2A240E] border border-[#E7C888]/30 text-[#FAF5E4] rounded-sm px-2.5 py-1 text-xs font-mono"
                                >
                                    {availableCurrencies.map((code) => (
                                        <option key={code} value={code}>
                                            {code}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <a
                                href="/admin/dashboard"
                                className="text-[11px] uppercase tracking-[0.16em] text-[#E7C888] hover:text-white transition-colors"
                            >
                                Admin Portal ↗
                            </a>
                        </div>
                    </div>
                )}
            </header>

            <main className="relative z-10 flex-1">
                {flash?.success && (
                    <div className="max-w-7xl mx-auto px-6 pt-5 ltj-toast-slide">
                        <div className="ltj-badge-emerald rounded-xl px-4 py-3 text-xs tracking-wide font-medium shadow-md">
                            {flash.success}
                        </div>
                    </div>
                )}
                {flash?.error && (
                    <div className="max-w-7xl mx-auto px-6 pt-5 ltj-toast-slide">
                        <div className="ltj-badge-rose rounded-xl px-4 py-3 text-xs tracking-wide font-medium shadow-md">
                            {flash.error}
                        </div>
                    </div>
                )}
                <div key={cleanPath} className="ltj-page-enter">
                    {children}
                </div>
            </main>

            <footer className="relative z-10 mt-16 border-t border-[#E7C888]/28 bg-[#2A240E] text-[#FAF5E4]">
                <div className="max-w-[1440px] mx-auto px-6 py-16 grid sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
                    <div className="lg:col-span-5 space-y-4">
                        <Link href="/" className="inline-block font-serif text-xl tracking-[0.22em] text-[#FAF5E4]">
                            LA TOYA <span className="text-[#E7C888]">FAST</span>
                        </Link>
                        <p className="text-xs text-[#D5CCA8] leading-relaxed max-w-sm">
                            Ready-to-wear capsules every 45 days, collaborative atelier customization, NFC-verified couture archives, circular exchange, and order-matched giving.
                        </p>
                        <div className="text-[10px] uppercase tracking-[0.22em] text-[#E7C888]/80 pt-1">
                            New York · Milan
                        </div>
                    </div>

                    <div className="lg:col-span-2 space-y-2.5 text-xs text-[#D5CCA8]">
                        <div className="text-[10px] uppercase tracking-[0.2em] text-[#E7C888] mb-3.5 font-medium">
                            Shop
                        </div>
                        <Link href="/shop" className="block hover:text-[#FAF5E4] transition">All Pieces</Link>
                        <Link href="/shop?tier=fast" className="block hover:text-[#FAF5E4] transition">Ready-to-Wear</Link>
                        <Link href="/shop?tier=prestige" className="block hover:text-[#FAF5E4] transition">Prestige Editions</Link>
                        <Link href="/exchange" className="block hover:text-[#FAF5E4] transition">Pre-Owned & Exchange</Link>
                    </div>

                    <div className="lg:col-span-2 space-y-2.5 text-xs text-[#D5CCA8]">
                        <div className="text-[10px] uppercase tracking-[0.2em] text-[#E7C888] mb-3.5 font-medium">
                            Atelier
                        </div>
                        <Link href="/studio" className="block hover:text-[#FAF5E4] transition">Co-Design Studio</Link>
                        <Link href="/creators" className="block hover:text-[#FAF5E4] transition">Creator Gallery</Link>
                        <Link href="/auctions" className="block hover:text-[#FAF5E4] transition">Archive Auctions</Link>
                        <Link href="/community" className="block hover:text-[#FAF5E4] transition">Community Polls</Link>
                    </div>

                    <div className="lg:col-span-3 space-y-2.5 text-xs text-[#D5CCA8]">
                        <div className="text-[10px] uppercase tracking-[0.2em] text-[#E7C888] mb-3.5 font-medium">
                            House & Account
                        </div>
                        <Link href="/humanity-wall" className="flex items-center gap-1.5 hover:text-emerald-300 transition">
                            <HeartHandshake className="w-3.5 h-3.5" /> Humanity Ledger
                        </Link>
                        <Link href="/profile" className="block hover:text-[#FAF5E4] transition">Sizing & Measurements</Link>
                        <Link href={user ? '/dashboard' : '/login'} className="block hover:text-[#FAF5E4] transition">
                            {user ? 'Member Dashboard' : 'Sign In / Register'}
                        </Link>
                        <a href="/admin/dashboard" className="inline-flex items-center gap-1 text-[#E7C888] hover:text-white transition pt-1">
                            Admin Portal <ArrowUpRight className="w-3 h-3" />
                        </a>
                    </div>
                </div>

                <div className="border-t border-[#E7C888]/15">
                    <div className="max-w-[1440px] mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-[10px] uppercase tracking-[0.2em] text-[#D5CCA8]/80">
                        <span>© {new Date().getFullYear()} La Toya Jackson (FAST)</span>

                        <div className="flex items-center gap-4">
                            <span className="inline-flex items-center gap-1.5">
                                <Globe className="w-3 h-3 text-[#E7C888]" />
                                <select
                                    aria-label="Footer Currency"
                                    value={currentCurrency}
                                    onChange={(e) => switchCurrency(e.target.value)}
                                    className="bg-transparent text-[10px] font-mono uppercase tracking-wider text-[#FAF5E4] focus:outline-none cursor-pointer"
                                >
                                    {availableCurrencies.map((code) => (
                                        <option key={code} value={code}>
                                            {code}
                                        </option>
                                    ))}
                                </select>
                            </span>
                            <Link href="/humanity-wall" className="hover:text-[#FAF5E4] transition">
                                Impact Ledger
                            </Link>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
