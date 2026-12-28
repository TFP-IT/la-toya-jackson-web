import { Link, router, usePage } from '@inertiajs/react';
import { Crown, Globe, HeartHandshake, LogOut, Menu, ShoppingBag, User, X } from 'lucide-react';
import { useState } from 'react';
import AmbientBackdrop from '@/Components/ui/AmbientBackdrop';

export default function AppLayout({ children }) {
    const { url, props } = usePage();
    const { auth, flash, cartCount = 0, currency } = props;
    const user = auth?.user;
    const [mobileOpen, setMobileOpen] = useState(false);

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

    const switchCurrency = (nextCode) => {
        if (!nextCode || nextCode === currentCurrency) {
            return;
        }
        router.post('/currency', { currency: nextCode }, { preserveScroll: true });
    };

    const isActiveLink = (href) => {
        const cleanPath = (url || '').split('?')[0];
        return cleanPath === href || cleanPath.startsWith(`${href}/`);
    };

    return (
        <div className="min-h-screen flex flex-col bg-[#070709] text-[#F6F2EB] selection:bg-[#C8A96E]/30 selection:text-[#F6F2EB] relative">
            <AmbientBackdrop />

            {/* Top Editorial Announcement Strip */}
            <div className="relative z-40 border-b border-white/[0.06] bg-black/70 backdrop-blur-md text-[10px] uppercase tracking-[0.28em] text-[#DFC38D]/90 text-center py-2 px-4">
                Every 45 Days. New Designs. New Dreams. &nbsp;·&nbsp; Buy One, Give One Worldwide
            </div>

            {/* Floating 3D Smoked-Glass Header */}
            <header className="sticky top-2 sm:top-3 z-50 px-3 sm:px-6 mt-2 sm:mt-3">
                <div className="max-w-[1440px] mx-auto ltj-glass-elevated rounded-2xl px-4 lg:px-5 xl:px-6 h-16 sm:h-[72px] flex items-center justify-between gap-2 xl:gap-4">
                    {/* Left: Mobile Menu + Iconic Brand */}
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(!mobileOpen)}
                            className="lg:hidden p-2 rounded-xl ltj-btn-glass text-white/80 hover:text-white cursor-pointer"
                            aria-label="Toggle Menu"
                        >
                            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                        </button>

                        <Link href="/" className="flex flex-col group flex-shrink-0">
                            <span className="font-serif text-lg lg:text-base xl:text-xl tracking-[0.18em] lg:tracking-[0.14em] xl:tracking-[0.22em] text-[#F6F2EB] group-hover:text-[#DFC38D] transition whitespace-nowrap">
                                LA TOYA <span className="text-[#C8A96E]">FAST</span>
                            </span>
                            <span className="text-[8px] sm:text-[9px] uppercase tracking-[0.28em] xl:tracking-[0.34em] text-white/45 -mt-0.5">
                                The Fashion Democracy
                            </span>
                        </Link>
                    </div>

                    {/* Center: All Primary Nav Links visible from 1024px+ */}
                    <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1.5 rounded-full ltj-glass-well px-1.5 xl:px-2 py-1">
                        {navLinks.map((item) => {
                            const active = isActiveLink(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`px-2 xl:px-3 py-1.5 rounded-full text-[10px] uppercase tracking-[0.11em] xl:tracking-[0.18em] transition duration-200 whitespace-nowrap ${
                                        active
                                            ? 'bg-[#C8A96E]/20 text-[#DFC38D] border border-[#C8A96E]/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]'
                                            : 'text-white/65 hover:text-[#F6F2EB] hover:bg-white/[0.04] border border-transparent'
                                    }`}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Right: Currency, Bag & Member Controls */}
                    <div className="flex items-center justify-end gap-2 xl:gap-3 flex-shrink-0">
                        <div className="hidden sm:flex items-center gap-1 rounded-full ltj-glass-well px-2 xl:px-2.5 py-1 text-[10px] text-white/75">
                            <Globe className="w-3 h-3 text-[#C8A96E]" />
                            <select
                                aria-label="Currency"
                                value={currentCurrency}
                                onChange={(e) => switchCurrency(e.target.value)}
                                className="bg-transparent text-[10px] font-mono uppercase tracking-wider text-white/85 focus:outline-none cursor-pointer"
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
                            className="relative p-2 rounded-full ltj-btn-glass text-white/80 hover:text-[#DFC38D]"
                            title="Shopping Bag"
                        >
                            <ShoppingBag className="w-4 h-4" />
                            {cartCount > 0 && (
                                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full ltj-btn-gold text-[9px] font-bold flex items-center justify-center">
                                    {cartCount}
                                </span>
                            )}
                        </Link>

                        {user ? (
                            <div className="flex items-center gap-2">
                                <Link
                                    href="/dashboard"
                                    className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#C8A96E]/15 border border-[#C8A96E]/45 text-[10px] font-mono uppercase tracking-[0.14em] text-[#DFC38D] hover:bg-[#C8A96E]/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] transition"
                                >
                                    <User className="w-3 h-3" /> {Number(user.points_balance || 0).toLocaleString()} pts
                                </Link>
                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    className="p-2 rounded-full ltj-btn-glass text-white/60 hover:text-white cursor-pointer"
                                    title="Sign out"
                                >
                                    <LogOut className="w-4 h-4" />
                                </Link>
                            </div>
                        ) : (
                            <Link
                                href="/login"
                                className="px-4 py-1.5 rounded-full ltj-btn-gold text-[10px] font-semibold uppercase tracking-[0.2em]"
                            >
                                Sign In
                            </Link>
                        )}
                    </div>
                </div>

                {/* Mobile Glass Drawer */}
                {mobileOpen && (
                    <div className="lg:hidden mt-2 max-w-[1440px] mx-auto ltj-glass-elevated rounded-2xl p-5 space-y-2.5">
                        <div className="grid grid-cols-2 gap-2">
                            {navLinks.map((item) => {
                                const active = isActiveLink(item.href);
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMobileOpen(false)}
                                        className={`px-3.5 py-2.5 rounded-xl text-xs uppercase tracking-[0.18em] transition ${
                                            active
                                                ? 'bg-[#C8A96E]/20 border border-[#C8A96E]/40 text-[#DFC38D]'
                                                : 'ltj-glass-well text-white/75 hover:text-[#DFC38D]'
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
                                    className="px-3.5 py-2.5 rounded-xl text-xs uppercase tracking-[0.18em] bg-[#C8A96E]/15 border border-[#C8A96E]/35 text-[#DFC38D]"
                                >
                                    Dashboard
                                </Link>
                            )}
                        </div>

                        <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2 text-xs text-white/70">
                                <Globe className="w-3.5 h-3.5 text-[#C8A96E]" />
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
                            <a href="/admin/dashboard" className="text-[11px] uppercase tracking-[0.2em] text-[#C8A96E]">
                                Admin Portal ↗
                            </a>
                        </div>
                    </div>
                )}
            </header>

            <main className="relative z-10 flex-1">
                {flash?.success && (
                    <div className="max-w-7xl mx-auto px-6 pt-5">
                        <div className="ltj-glass-emerald rounded-xl px-4 py-3 text-xs tracking-wide text-emerald-200 flex items-center justify-between">
                            <span>{flash.success}</span>
                        </div>
                    </div>
                )}
                {flash?.error && (
                    <div className="max-w-7xl mx-auto px-6 pt-5">
                        <div className="rounded-xl border border-rose-500/40 bg-rose-950/50 backdrop-blur-md px-4 py-3 text-xs tracking-wide text-rose-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
                            {flash.error}
                        </div>
                    </div>
                )}
                {children}
            </main>

            {/* Architectural Smoked-Glass Footer */}
            <footer className="relative z-10 mt-16 border-t border-white/[0.08] bg-black/50 backdrop-blur-xl">
                <div className="max-w-[1440px] mx-auto px-6 py-16 grid md:grid-cols-4 gap-10">
                    <div className="md:col-span-2 space-y-4">
                        <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full ltj-glass-well">
                            <Crown className="w-3.5 h-3.5 text-[#C8A96E]" />
                            <span className="font-serif text-sm tracking-[0.24em] text-[#F6F2EB]">LA TOYA FAST</span>
                        </div>
                        <p className="text-xs text-white/55 leading-relaxed max-w-md">
                            Fashion for All. Designed by All. An integrated global ecosystem uniting affordable luxury, community co-creation, RFID/NFC authentication, circular exchange, and verified humanitarian impact.
                        </p>
                    </div>
                    <div className="space-y-2.5 text-[11px] uppercase tracking-[0.18em] text-white/55">
                        <div className="text-[#C8A96E] mb-3 font-medium">Ecosystem</div>
                        <Link href="/shop" className="block hover:text-[#F6F2EB] transition">Catalog</Link>
                        <Link href="/studio" className="block hover:text-[#F6F2EB] transition">Design Studio</Link>
                        <Link href="/creators" className="block hover:text-[#F6F2EB] transition">Creators</Link>
                        <Link href="/exchange" className="block hover:text-[#F6F2EB] transition">Circular Exchange</Link>
                    </div>
                    <div className="space-y-2.5 text-[11px] uppercase tracking-[0.18em] text-white/55">
                        <div className="text-[#C8A96E] mb-3 font-medium">Impact & Access</div>
                        <Link href="/humanity-wall" className="flex items-center gap-1.5 hover:text-emerald-300 transition">
                            <HeartHandshake className="w-3.5 h-3.5" /> Humanity Wall
                        </Link>
                        <Link href="/auctions" className="block hover:text-[#F6F2EB] transition">Archive Auctions</Link>
                        <Link href="/community" className="block hover:text-[#F6F2EB] transition">Fashion Parliament</Link>
                        <Link href="/profile" className="block hover:text-[#F6F2EB] transition">Fashion Profile</Link>
                        <a href="/admin/dashboard" className="block text-[#C8A96E]/85 hover:text-[#DFC38D] transition pt-1">
                            Admin Portal ↗
                        </a>
                    </div>
                </div>
                <div className="border-t border-white/[0.06] py-5 px-6 text-center text-[10px] font-mono uppercase tracking-[0.26em] text-white/35">
                    © {new Date().getFullYear()} La Toya Jackson (FAST) · The Fashion Democracy
                </div>
            </footer>
        </div>
    );
}
