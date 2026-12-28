import { Link, router, usePage } from '@inertiajs/react';
import { Globe, HeartHandshake, LogOut, Menu, ShoppingBag, User, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import AmbientBackdrop from '@/Components/ui/AmbientBackdrop';

export default function AppLayout({ children }) {
    const { url, props } = usePage();
    const { auth, flash, cartCount = 0, currency } = props;
    const user = auth?.user;
    const [mobileOpen, setMobileOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [bagPop, setBagPop] = useState(false);

    const progressRef = useRef(null);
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

    useEffect(() => {
        if (typeof window === 'undefined') {
            return undefined;
        }

        let rafId = 0;
        const onScroll = () => {
            if (rafId) return;
            rafId = requestAnimationFrame(() => {
                const y = window.scrollY || 0;
                setScrolled(y > 24);

                const docHeight = document.documentElement.scrollHeight - window.innerHeight;
                const pct = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
                if (progressRef.current) {
                    progressRef.current.style.transform = `scaleX(${pct.toFixed(4)})`;
                }
                rafId = 0;
            });
        };

        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', onScroll);
            if (rafId) cancelAnimationFrame(rafId);
        };
    }, []);

    const switchCurrency = (nextCode) => {
        if (!nextCode || nextCode === currentCurrency) {
            return;
        }
        router.post('/currency', { currency: nextCode }, { preserveScroll: true });
    };

    const isActiveLink = (href) => {
        return cleanPath === href || cleanPath.startsWith(`${href}/`);
    };

    return (
        <div className="min-h-screen flex flex-col bg-[#F6F4EF] text-[#161618] selection:bg-[#8C6A3D]/20 selection:text-[#161618] relative">
            <AmbientBackdrop />

            {/* Top Hairline Scroll Progress Bar */}
            <div className="fixed top-0 left-0 right-0 z-[60] h-[2px] pointer-events-none" aria-hidden="true">
                <div
                    ref={progressRef}
                    className="h-full w-full origin-left bg-[#8C6A3D]"
                    style={{ transform: 'scaleX(0)' }}
                />
            </div>

            {/* Subtle Top Announcement Bar */}
            <div className="relative z-40 bg-[#161618] text-[10px] uppercase tracking-[0.26em] text-[#F6F4EF]/85 text-center py-2 px-4">
                Season 01 · Every 45 Days &nbsp;·&nbsp; Buy One, Give One Worldwide
            </div>

            {/* Floating Porcelain Frosted-Glass Navigation */}
            <header
                className={`sticky z-50 px-3 sm:px-6 transition-all duration-300 ${
                    scrolled ? 'top-1.5 sm:top-2 mt-1.5 sm:mt-2' : 'top-2 sm:top-3 mt-2 sm:mt-3'
                }`}
            >
                <div
                    className={`max-w-[1440px] mx-auto ltj-glass-elevated rounded-2xl px-4 lg:px-5 xl:px-6 flex items-center justify-between gap-2 xl:gap-4 transition-all duration-300 ${
                        scrolled ? 'h-14 sm:h-16 shadow-lg' : 'h-16 sm:h-[72px]'
                    }`}
                >
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(!mobileOpen)}
                            className="lg:hidden p-2 rounded-xl ltj-btn-glass cursor-pointer"
                            aria-label="Toggle Menu"
                        >
                            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                        </button>

                        <Link href="/" className="flex flex-col group flex-shrink-0">
                            <span className="font-serif text-lg lg:text-base xl:text-xl tracking-[0.18em] lg:tracking-[0.14em] xl:tracking-[0.22em] text-[#161618] group-hover:text-[#72532B] transition whitespace-nowrap">
                                LA TOYA <span className="text-[#8C6A3D]">FAST</span>
                            </span>
                            <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.26em] xl:tracking-[0.3em] text-[#5E5B55] -mt-0.5">
                                New York · Milan
                            </span>
                        </Link>
                    </div>

                    <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 rounded-full ltj-glass-well px-1.5 py-1">
                        {navLinks.map((item) => {
                            const active = isActiveLink(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`px-2.5 xl:px-3.5 py-1.5 rounded-full text-[10px] font-medium uppercase tracking-[0.11em] xl:tracking-[0.16em] transition duration-200 whitespace-nowrap ${
                                        active
                                            ? 'bg-[#161618] text-[#F6F4EF] shadow-sm'
                                            : 'text-[#5E5B55] hover:text-[#161618] hover:bg-white/60'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="flex items-center justify-end gap-2 xl:gap-3 flex-shrink-0">
                        <div className="hidden sm:flex items-center gap-1 rounded-full ltj-glass-well px-2.5 py-1 text-[10px] text-[#5E5B55]">
                            <Globe className="w-3 h-3 text-[#8C6A3D]" />
                            <select
                                aria-label="Currency"
                                value={currentCurrency}
                                onChange={(e) => switchCurrency(e.target.value)}
                                className="bg-transparent text-[10px] font-mono uppercase tracking-wider text-[#161618] focus:outline-none cursor-pointer"
                            >
                                {availableCurrencies.map((code) => (
                                    <option key={code} value={code}>
                                        {code}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <Link
                            href="/cart"
                            className="relative p-2 rounded-full ltj-btn-glass"
                            title="Shopping Bag"
                        >
                            <ShoppingBag className="w-4 h-4" />
                            {cartCount > 0 && (
                                <span
                                    className={`absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#161618] text-[#F6F4EF] text-[9px] font-mono font-bold flex items-center justify-center ${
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
                                    className="hidden sm:inline-flex items-center gap-1.5 px-3 xl:px-3.5 py-1.5 rounded-full ltj-glass-prestige text-[10px] font-mono uppercase tracking-[0.12em] text-[#72532B] hover:border-[#8C6A3D]/55 active:scale-95 transition"
                                >
                                    <User className="w-3 h-3" /> {Number(user.points_balance || 0).toLocaleString()} pts
                                </Link>
                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    className="p-2 rounded-full ltj-btn-glass text-[#5E5B55] hover:text-[#161618] cursor-pointer"
                                    title="Sign out"
                                >
                                    <LogOut className="w-4 h-4" />
                                </Link>
                            </div>
                        ) : (
                            <Link
                                href="/login"
                                className="px-4 py-1.5 rounded-full ltj-btn-primary ltj-btn-sheen text-[10px] font-medium uppercase tracking-[0.18em]"
                            >
                                Sign In
                            </Link>
                        )}
                    </div>
                </div>

                {mobileOpen && (
                    <div className="lg:hidden mt-2 max-w-[1440px] mx-auto ltj-glass-elevated rounded-2xl p-5 space-y-2.5 ltj-modal-enter">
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
                                                ? 'bg-[#161618] text-[#F6F4EF]'
                                                : 'ltj-glass-well text-[#161618]'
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
                                    className="px-3.5 py-2.5 rounded-xl text-xs uppercase tracking-[0.16em] ltj-glass-prestige text-[#72532B]"
                                >
                                    Account
                                </Link>
                            )}
                        </div>

                        <div className="pt-3 border-t border-[#161618]/10 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2 text-xs text-[#5E5B55]">
                                <Globe className="w-3.5 h-3.5 text-[#8C6A3D]" />
                                <select
                                    aria-label="Mobile Currency"
                                    value={currentCurrency}
                                    onChange={(e) => switchCurrency(e.target.value)}
                                    className="ltj-input-glass rounded-lg px-2.5 py-1 text-xs font-mono"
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
                                className="text-[11px] uppercase tracking-[0.16em] text-[#72532B] font-medium"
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
                        <div className="ltj-glass-emerald rounded-xl px-4 py-3 text-xs tracking-wide text-[#1E4D3B] font-medium">
                            {flash.success}
                        </div>
                    </div>
                )}
                {flash?.error && (
                    <div className="max-w-7xl mx-auto px-6 pt-5 ltj-toast-slide">
                        <div className="rounded-xl border border-rose-800/25 bg-rose-50/90 backdrop-blur-md px-4 py-3 text-xs tracking-wide text-[#881337] font-medium">
                            {flash.error}
                        </div>
                    </div>
                )}
                <div key={cleanPath} className="ltj-page-enter">
                    {children}
                </div>
            </main>

            <footer className="relative z-10 mt-16 border-t border-[#161618]/10 bg-[#EFECE5]/80 backdrop-blur-md">
                <div className="max-w-[1440px] mx-auto px-6 py-16 grid md:grid-cols-4 gap-10">
                    <div className="md:col-span-2 space-y-4">
                        <div className="font-serif text-lg tracking-[0.22em] text-[#161618]">
                            LA TOYA <span className="text-[#8C6A3D]">FAST</span>
                        </div>
                        <p className="text-xs text-[#5E5B55] leading-relaxed max-w-md">
                            Contemporary ready-to-wear, collaborative atelier customization, NFC-authenticated couture archives, circular resale, and order-matched humanitarian giving.
                        </p>
                    </div>
                    <div className="space-y-2.5 text-[11px] uppercase tracking-[0.16em] text-[#5E5B55]">
                        <div className="text-[#161618] mb-3 font-semibold">Collections</div>
                        <Link href="/shop" className="block hover:text-[#161618] transition">Catalog</Link>
                        <Link href="/studio" className="block hover:text-[#161618] transition">Atelier Studio</Link>
                        <Link href="/creators" className="block hover:text-[#161618] transition">Creator Gallery</Link>
                        <Link href="/exchange" className="block hover:text-[#161618] transition">LTJ Exchange</Link>
                    </div>
                    <div className="space-y-2.5 text-[11px] uppercase tracking-[0.16em] text-[#5E5B55]">
                        <div className="text-[#161618] mb-3 font-semibold">House & Impact</div>
                        <Link href="/humanity-wall" className="flex items-center gap-1.5 hover:text-[#1E4D3B] transition">
                            <HeartHandshake className="w-3.5 h-3.5" /> Humanity Ledger
                        </Link>
                        <Link href="/auctions" className="block hover:text-[#161618] transition">Archive Auctions</Link>
                        <Link href="/community" className="block hover:text-[#161618] transition">Community Polls</Link>
                        <Link href="/profile" className="block hover:text-[#161618] transition">Sizing Profile</Link>
                        <a href="/admin/dashboard" className="block text-[#72532B] hover:text-[#161618] transition pt-1">
                            Admin Portal ↗
                        </a>
                    </div>
                </div>
                <div className="border-t border-[#161618]/10 py-5 px-6 text-center text-[10px] font-mono uppercase tracking-[0.22em] text-[#5E5B55]">
                    © {new Date().getFullYear()} La Toya Jackson (FAST)
                </div>
            </footer>
        </div>
    );
}
