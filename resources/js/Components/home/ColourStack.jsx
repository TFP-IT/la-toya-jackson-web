import { useRef } from 'react';
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '@/lib/gsapSetup';

const LOOKS = [
    { ground: '#FF6FA8', shape: 'ltj-arch' },
    { ground: '#5FDDD8', shape: 'ltj-flower' },
    { ground: '#FF9A4D', shape: 'rounded-full' },
    { ground: '#7FE5AF', shape: 'ltj-leaf' },
];

/** Full-colour cards that pile up: each new one lands on the last and tips it back. */
export default function ColourStack({ steps }) {
    const rootRef = useRef(null);

    useGSAP(
        () => {
            if (prefersReducedMotion() || !window.matchMedia('(min-width: 1024px)').matches) {
                return;
            }
            const cards = gsap.utils.toArray('[data-stack]', rootRef.current);
            cards.forEach((card, index) => {
                const next = cards[index + 1];
                if (next) {
                    gsap.to(card.firstElementChild, {
                        scale: 0.9,
                        rotate: index % 2 ? 3 : -3,
                        transformOrigin: '50% 0%',
                        ease: 'none',
                        scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top+=90', scrub: true },
                    });
                }
                gsap.fromTo(
                    card.querySelector('[data-shape]'),
                    { rotate: index % 2 ? -14 : 14, scale: 0.8 },
                    { rotate: 0, scale: 1, ease: 'power1.out', scrollTrigger: { trigger: card, start: 'top bottom', end: 'top top+=90', scrub: true } }
                );
            });
            ScrollTrigger.refresh();
        },
        { scope: rootRef, dependencies: [steps.length] }
    );

    return (
        <ol ref={rootRef} className="space-y-4 lg:space-y-10">
            {steps.map((step, index) => {
                const look = LOOKS[index % LOOKS.length];
                return (
                    <li key={step.title} data-stack className="lg:sticky" style={{ top: `${5.25 + index * 0.9}rem` }}>
                        <div
                            className="rounded-[2.25rem] overflow-hidden grid lg:grid-cols-2 items-center gap-8 p-6 sm:p-12 lg:h-[calc(100svh-9.5rem)] lg:max-h-[46rem] text-ink"
                            style={{ backgroundColor: look.ground }}
                        >
                            <div className="max-lg:order-2">
                                <h3 className="font-serif text-[clamp(2.6rem,5.4vw,5.25rem)] !leading-[0.92]">{step.title}</h3>
                                <p className="mt-5 text-lg sm:text-xl max-w-[38ch]">{step.text}</p>
                                {step.extra && <div className="mt-6">{step.extra}</div>}
                                <div className="mt-7">{step.action}</div>
                            </div>
                            <div data-shape className="mx-auto w-[min(70vw,20rem)] lg:w-auto lg:h-[80%] aspect-square">
                                <img src={step.photo} alt="" loading="lazy" className={`w-full h-full object-cover bg-white ${look.shape}`} />
                            </div>
                        </div>
                    </li>
                );
            })}
        </ol>
    );
}
