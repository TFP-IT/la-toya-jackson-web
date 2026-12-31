import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '@/lib/gsapSetup';

/** A small round photo between two words that opens up to fill the screen. */
export default function PortalPhoto({ src, alt, before, after, children }) {
    const rootRef = useRef(null);

    useGSAP(
        () => {
            if (prefersReducedMotion()) {
                return;
            }
            const wide = window.matchMedia('(min-width: 1024px)').matches;
            const line = gsap.timeline({
                scrollTrigger: { trigger: rootRef.current, start: 'top top', end: 'bottom bottom', scrub: 0.4 },
            });
            line.fromTo('[data-photo]', { clipPath: 'circle(17vmin at 50% 50%)' }, { clipPath: 'circle(75vmax at 50% 50%)', ease: 'power2.in', duration: 1 }, 0)
                .fromTo('[data-photo] img', { scale: 0.62 }, { scale: 1, ease: 'power1.out', duration: 1 }, 0)
                .to('[data-before]', { ...(wide ? { scale: 0.6, transformOrigin: '0% 50%' } : { xPercent: -115 }), ease: 'power1.in', duration: 0.8 }, 0)
                .to('[data-after]', { ...(wide ? { scale: 0.6, transformOrigin: '100% 50%' } : { xPercent: 115 }), ease: 'power1.in', duration: 0.8 }, 0)
                .fromTo('[data-caption]', { yPercent: 130 }, { yPercent: 0, ease: 'power2.out', duration: 0.3 }, 0.95)
                .to({}, { duration: 0.25 });
        },
        { scope: rootRef }
    );

    return (
        <section ref={rootRef} className="relative h-[260vh] motion-reduce:h-svh bg-[#FFC629] text-ink">
            <div className="sticky top-0 h-svh overflow-hidden">
                <h2 className="absolute inset-0 flex max-md:flex-col items-center justify-between px-4 sm:px-8 max-md:py-24 font-serif text-[clamp(3.2rem,10.5vw,11rem)] !leading-[0.85]">
                    <span data-before className="md:w-[34vw]">{before}</span>
                    <span data-after className="md:w-[34vw] md:text-right">{after}</span>
                </h2>
                <div data-photo className="absolute max-lg:inset-0 lg:top-22 lg:bottom-6 lg:left-1/2 lg:-translate-x-1/2 lg:aspect-[1109/1242] lg:rounded-[2.25rem] overflow-hidden motion-reduce:[clip-path:circle(17vmin_at_50%_50%)]">
                    <img src={src} alt={alt} loading="lazy" className="w-full h-full object-cover object-[50%_18%]" />
                </div>
                <div className="absolute left-4 right-4 sm:left-8 sm:right-auto bottom-6 sm:bottom-10 overflow-hidden motion-reduce:hidden">
                    <div data-caption className="rounded-3xl bg-white p-5 sm:p-7 sm:max-w-md">{children}</div>
                </div>
            </div>
        </section>
    );
}
