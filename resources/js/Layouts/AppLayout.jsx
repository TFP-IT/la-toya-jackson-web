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

            {/* Slim Editorial Telemetry Strip (Deep Olive-Bronze Band) */}
            <div className="relative z-40 bg-[#2E2811] border-b border-[#E7C888]/30 text-[#FAF5E4]">
                <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-7 flex items-center justify-center sm:justify-between text-[9px] font-mono uppercase tracking-[0.24em]">
                    <span className="hidden sm:inline text-[#B4ADA2]">New York · Milan</span>
                    <span className="inline-flex items-center gap-2 text-[#F5EFE6]">
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 ltj-pulse-ring" />
                        Season 01 · Every 45 Days
                    </span>
                    <Link
                        href="/humanity-wall"
                        className="hidden md:inline-flex items-center gap-1 text-[#E7C888] hover:text-white transition-colors"
                    >
                        Buy One, Give One <ArrowUpRight className="w-2.5 h-2.5" />
                    </Link>
                </div>
            </div>

            {/* Architectural Edge-to-Edge Frosted Espresso Header */}
            <header
                className={`sticky top-0 z-50 w-full text-[#F5EFE6] transition-colors duration-300 ${
                    scrolled ? 'ltj-nav-ribbon ltj-nav-ribbon-scrolled' : 'ltj-nav-ribbon'
                }`}
            >
                <div
                    className={`max-w-[1440px] mx-auto px-4 sm:px-6 flex items-center justify-between gap-3 xl:gap-6 transition-[height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        scrolled ? 'h-14' : 'h-16 sm:h-[68px]'
                    }`}
                >
                    {/* Left Brand Lockup */}
                    <div className="flex items-center gap-2.5 min-w-0">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(!mobileOpen)}
                            className="lg:hidden p-2 rounded-xl bg-white/10 border border-white/15 text-[#F5EFE6] hover:bg-white/15 cursor-pointer"
                            aria-label="Toggle Menu"
                        >
                            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                        </button>

                        <Link href="/" className="flex items-center gap-3 group flex-shrink-0">
                            <span
                                className="ltj-monogram-crest hidden sm:flex items-center justify-center font-serif text-sm font-semibold"
                                aria-hidden="true"
                            >
                                L
                            </span>
                            <span className="flex flex-col">
                                <span className="font-serif text-base sm:text-lg xl:text-xl tracking-[0.18em] xl:tracking-[0.22em] text-[#F5EFE6] group-hover:text-[#F4DCA7] transition-colors whitespace-nowrap">
                                    LA TOYA <span className="text-[#E7C888]">FAST</span>
                                </span>
                                <span className="text-[8px] uppercase tracking-[0.28em] text-[#B4ADA2] -mt-0.5 hidden sm:block">
                                    Atelier · Couture Archive
                                </span>
                            </span>
                        </Link>
                    </div>

                    {/* Center Open Navigation Track with Gliding Gold Indicator */}
                    <nav
                        className="hidden lg:flex relative items-center gap-0.5 xl:gap-1 py-1"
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
                                    className={`relative z-10 px-3 xl:px-3.5 py-1.5 rounded-full text-[10px] font-medium uppercase tracking-[0.13em] xl:tracking-[0.17em] whitespace-nowrap transition-colors duration-200 ${
                                        active
                                            ? 'text-[#F5EFE6] font-semibold'
                                            : 'text-[#B4ADA2] hover:text-[#F5EFE6]'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Right Unified Glass Utility Capsule & Account Action */}
                    <div className="flex items-center justify-end gap-2.5 flex-shrink-0">
                        <div className="ltj-utility-capsule hidden sm:inline-flex items-center rounded-full pl-3 pr-1.5 py-1 gap-2">
                            <div className="flex items-center gap-1.5 text-[10px] text-[#B4ADA2]">
                                <Globe className="w-3 h-3 text-[#E7C888]" />
                                <select
                                    aria-label="Currency"
                                    value={currentCurrency}
                                    onChange={(e) => switchCurrency(e.target.value)}
                                    className="bg-transparent text-[10px] font-mono uppercase tracking-wider text-[#F5EFE6] focus:outline-none cursor-pointer"
                                >
                                    {availableCurrencies.map((code) => (
                                        <option key={code} value={code}>
                                            {code}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <span className="w-px h-4 bg-white/15" aria-hidden="true" />

                            <button
                                type="button"
                                onClick={() => setSearchOpen(true)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[#B4ADA2] hover:text-[#F5EFE6] hover:bg-white/10 transition-colors cursor-pointer"
                                title="Search Catalog (Cmd/Ctrl+K)"
                                aria-label="Search catalog"
                            >
                                <Search className="w-3.5 h-3.5" />
                            </button>

                            <Link
                                href={user ? '/dashboard?tab=wishlist' : '/login'}
                                className="relative inline-flex items-center px-2 py-1 rounded-full text-[#B4ADA2] hover:text-rose-300 hover:bg-white/10 transition-colors"
                                title="Wishlist"
                                aria-label="Saved wishlist"
                            >
                                <Heart className="w-3.5 h-3.5" />
                                {wishlistProductIds.length > 0 && (
                                    <span className="min-w-4 h-4 px-1 ml-1 rounded-full bg-rose-500/80 text-white text-[9px] font-mono font-bold flex items-center justify-center">
                                        {wishlistProductIds.length}
                                    </span>
                                )}
                            </Link>

                            <Link
                                href="/cart"
                                className="relative inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[#F5EFE6] hover:bg-white/10 transition-colors"
                                title="Shopping Bag"
                            >
                                <ShoppingBag className="w-3.5 h-3.5" />
                                {cartCount > 0 && (
                                    <span
                                        className={`min-w-4 h-4 px-1 rounded-full bg-[#E7C888] text-[#111114] text-[9px] font-mono font-bold flex items-center justify-center ${
                                            bagPop ? 'ltj-badge-pop' : ''
                                        }`}
                                    >
                                        {cartCount}
                                    </span>
                                )}
                            </Link>
                        </div>

                        <button
                            type="button"
                            onClick={() => setSearchOpen(true)}
                            className="sm:hidden relative p-2 rounded-full bg-white/10 border border-white/15 text-[#F5EFE6] cursor-pointer"
                            title="Search Catalog"
                            aria-label="Search catalog"
                        >
                            <Search className="w-4 h-4" />
                        </button>

                        <Link
                            href="/cart"
                            className="sm:hidden relative p-2 rounded-full bg-white/10 border border-white/15 text-[#F5EFE6]"
                            title="Shopping Bag"
                        >
                            <ShoppingBag className="w-4 h-4" />
                            {cartCount > 0 && (
                                <span
                                    className={`absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#E7C888] text-[#111114] text-[9px] font-mono font-bold flex items-center justify-center ${
                                        bagPop ? 'ltj-badge-pop' : ''
                                    }`}
                                >
                                    {cartCount}
                                </span>
                            )}
                        </Link>

                        {user ? (
                            <div className="flex items-center gap-2">
                                <Link
                                    href="/dashboard"
                                    className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#2C2117] border border-[#E7C888]/50 text-[10px] font-mono uppercase tracking-[0.12em] text-[#F4DCA7] hover:border-[#F4DCA7] active:scale-95 transition"
                                >
                                    <User className="w-3 h-3" /> {Number(user.points_balance || 0).toLocaleString()} pts
                                </Link>
                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    className="p-2 rounded-full bg-white/10 border border-white/15 text-[#CFC7BC] hover:text-white cursor-pointer"
                                    title="Sign out"
                                >
                                    <LogOut className="w-4 h-4" />
                                </Link>
                            </div>
                        ) : (
                            <Link
                                href="/login"
                                className="group/btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full ltj-btn-primary ltj-btn-sheen text-[10px] font-semibold uppercase tracking-[0.18em]"
                            >
                                Sign In
                                <ArrowUpRight className="w-3 h-3 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                            </Link>
                        )}
                    </div>
                </div>

                {mobileOpen && (
                    <div className="lg:hidden border-t border-[#E7C888]/34 bg-[#383115]/96 px-4 py-5 space-y-3 ltj-modal-enter shadow-xl">
                        <div className="grid grid-cols-2 gap-2">
                            {navLinks.map((item) => {
                                const active = isActiveLink(item.href);
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMobileOpen(false)}
                                        className={`px-3.5 py-2.5 rounded-xl text-xs uppercase tracking-[0.16em] transition ${
                                            active
                                                ? 'bg-[#E7C888] text-[#111114] font-semibold'
                                                : 'bg-white/10 border border-white/10 text-[#F5EFE6]'
                                        }`}
                                    >
                                        {item.label}
                                    </Link>
                                );
                            })}
                            {user && (
                                <Link
                                    href="/dashboard"
                                    onClick={() => setMobileOpen(false)}
                                    className="px-3.5 py-2.5 rounded-xl text-xs uppercase tracking-[0.16em] bg-[#2C2117] border border-[#E7C888]/40 text-[#F4DCA7]"
                                >
                                    Account
                                </Link>
                            )}
                        </div>

                        <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2 text-xs text-[#CFC7BC]">
                                <Globe className="w-3.5 h-3.5 text-[#E7C888]" />
                                <select
                                    aria-label="Mobile Currency"
                                    value={currentCurrency}
                                    onChange={(e) => switchCurrency(e.target.value)}
                                    className="bg-[#120E0B] border border-white/15 text-[#F5EFE6] rounded-lg px-2.5 py-1 text-xs font-mono"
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
                                className="text-[11px] uppercase tracking-[0.16em] text-[#E7C888] hover:text-white font-medium transition-colors"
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

            <footer className="relative z-10 mt-16 border-t border-[#E7C888]/35 bg-[#2A240E] text-[#FAF5E4]">
                <div className="max-w-[1440px] mx-auto px-6 py-16 grid md:grid-cols-4 gap-10">
                    <div className="md:col-span-2 space-y-4">
                        <div className="font-serif text-lg tracking-[0.22em] text-[#F5EFE6]">
                            LA TOYA <span className="text-[#E7C888]">FAST</span>
                        </div>
                        <p className="text-xs text-[#B4ADA2] leading-relaxed max-w-md">
                            Contemporary ready-to-wear, collaborative atelier customization, NFC-authenticated couture archives, circular resale, and order-matched humanitarian giving.
                        </p>
                    </div>
                    <div className="space-y-2.5 text-[11px] uppercase tracking-[0.16em] text-[#B4ADA2]">
                        <div className="text-[#E7C888] mb-3 font-semibold">Collections</div>
                        <Link href="/shop" className="block hover:text-[#F5EFE6] transition">Catalog</Link>
                        <Link href="/studio" className="block hover:text-[#F5EFE6] transition">Atelier Studio</Link>
                        <Link href="/creators" className="block hover:text-[#F5EFE6] transition">Creator Gallery</Link>
                        <Link href="/exchange" className="block hover:text-[#F5EFE6] transition">LTJ Exchange</Link>
                    </div>
                    <div className="space-y-2.5 text-[11px] uppercase tracking-[0.16em] text-[#B4ADA2]">
                        <div className="text-[#E7C888] mb-3 font-semibold">House & Impact</div>
                        <Link href="/humanity-wall" className="flex items-center gap-1.5 hover:text-emerald-300 transition">
                            <HeartHandshake className="w-3.5 h-3.5" /> Humanity Ledger
                        </Link>
                        <Link href="/auctions" className="block hover:text-[#F5EFE6] transition">Archive Auctions</Link>
                        <Link href="/community" className="block hover:text-[#F5EFE6] transition">Community Polls</Link>
                        <Link href="/profile" className="block hover:text-[#F5EFE6] transition">Sizing Profile</Link>
                        <a href="/admin/dashboard" className="block text-[#E7C888] hover:text-white transition pt-1">
                            Admin Portal ↗
                        </a>
                    </div>
                </div>
                <div className="border-t border-white/10 py-5 px-6 text-center text-[10px] font-mono uppercase tracking-[0.22em] text-[#B4ADA2]/75">
                    © {new Date().getFullYear()} La Toya Jackson (FAST)
                </div>
            </footer>
        </div>
    );
}
