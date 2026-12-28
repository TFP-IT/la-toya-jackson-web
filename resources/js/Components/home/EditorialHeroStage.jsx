import { Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import { useEffect, useState } from 'react';

function useDropCountdown(launchDate) {
    const compute = () => {
        const target = launchDate
            ? new Date(launchDate).getTime()
            : Date.now() + 12 * 24 * 60 * 60 * 1000;
        const now = Date.now();
        const fallbackTarget = target <= now ? now + 12 * 24 * 60 * 60 * 1000 : target;
        const diff = Math.max(0, fallbackTarget - now);
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const mins = Math.floor((diff / (1000 * 60)) % 60);
        const secs = Math.floor((diff / 1000) % 60);
        return {
            days: String(days).padStart(2, '0'),
            hours: String(hours).padStart(2, '0'),
            mins: String(mins).padStart(2, '0'),
            secs: String(secs).padStart(2, '0'),
        };
    };

    const [parts, setParts] = useState(compute);

    useEffect(() => {
        const timer = window.setInterval(() => setParts(compute()), 1000);
        return () => window.clearInterval(timer);
    }, [launchDate]);

    return parts;
}

export default function EditorialHeroStage({ slides = [], every45Drop }) {
    const [activeIdx, setActiveIdx] = useState(0);
    const countdown = useDropCountdown(every45Drop?.launch_date);

    useEffect(() => {
        if (slides.length <= 1) {
            return undefined;
        }
        const timer = window.setInterval(() => {
            setActiveIdx((prev) => (prev + 1) % slides.length);
        }, 5500);
        return () => window.clearInterval(timer);
    }, [slides.length]);

    const current = slides[activeIdx] || null;
    if (!current) {
        return null;
    }

    return (
        <div className="mx-auto max-w-[460px]">
            {/* Crisp Unboxed Editorial Portrait Frame */}
            <Link
                href={`/products/${current.slug}`}
                className="group relative block aspect-[4/5] w-full overflow-hidden rounded-sm bg-[#EFE6DC] border border-[#383115]/15"
            >
                {slides.map((slide, idx) => (
                    <img
                        key={slide.id}
                        src={slide.thumbnail_url || slide.image_url}
                        alt={slide.name}
                        className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ${
                            idx === activeIdx ? 'opacity-100' : 'opacity-0 pointer-events-none'
                        }`}
                    />
                ))}
            </Link>

            {/* Quiet Gallery Caption Strip Below Photo */}
            <div className="mt-3 pt-3 border-t border-[#383115]/18 flex items-start justify-between gap-4">
                <div className="min-w-0">
                    <Link
                        href={`/products/${current.slug}`}
                        className="font-serif text-lg ltj-ink hover:text-[#383115] transition-colors inline-flex items-center gap-1"
                    >
                        <span className="truncate">{current.name}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                    </Link>
                    <div className="text-[11px] ltj-muted mt-0.5 tabular-nums">
                        {every45Drop?.name || 'Drop 01'} · Closes in {countdown.days}d {countdown.hours}h {countdown.mins}m {countdown.secs}s
                    </div>
                </div>

                {slides.length > 1 && (
                    <div className="flex items-center gap-2 pt-1.5 shrink-0">
                        {slides.map((slide, idx) => (
                            <button
                                key={slide.id}
                                type="button"
                                onClick={() => setActiveIdx(idx)}
                                aria-label={`Show ${slide.name}`}
                                className={`text-[11px] font-mono transition cursor-pointer ${
                                    idx === activeIdx
                                        ? 'ltj-ink font-semibold underline underline-offset-4'
                                        : 'ltj-muted opacity-60 hover:opacity-100'
                                }`}
                            >
                                0{idx + 1}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
