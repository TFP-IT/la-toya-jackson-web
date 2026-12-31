import { Link, router, usePage } from '@inertiajs/react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import AddButton from '@/Components/shop/AddButton';
import { formatCurrency } from '@/lib/formatCurrency';
import { gateTime, RING, SHOW_END } from './showClock';
import starUrl from '../../../images/la-toya-showtime.webp';


/** Can this browser draw the show at all? */
export function canStageShow() {
    if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return false;
    }
    const gl = document.createElement('canvas').getContext('webgl2');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return Boolean(gl);
}

/** One long camera move: curtain, star, carousel, through the O, and on past four gates. */
export default function StageShow({ products, steps, quickAdd, nextId, onFail }) {
    const { currency } = usePage().props;
    const rootRef = useRef(null);
    const canvasRef = useRef(null);
    const panelsRef = useRef([]);
    const [front, setFront] = useState(0);
    const [ready, setReady] = useState(false);
    const product = products[front];

    const chapters = [
        [-1, 0.72],
        RING,
        ...steps.map((_, index) => gateTime(index)),
    ];

    const goTo = (time, behavior = 'smooth') => {
        const root = rootRef.current;
        const top = root.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top + (time / SHOW_END) * (root.offsetHeight - window.innerHeight), behavior });
    };

    useEffect(() => {
        const readTime = () => {
            const root = rootRef.current;
            if (!root) {
                return 0;
            }
            const length = root.offsetHeight - window.innerHeight;
            return Math.min(1, Math.max(0, -root.getBoundingClientRect().top / length)) * SHOW_END;
        };
        const showPanels = () => {
            const time = readTime();
            chapters.forEach(([from, to], index) => {
                const panel = panelsRef.current[index];
                if (panel) {
                    const on = time >= from && time <= to;
                    panel.dataset.on = on;
                    panel.dataset.past = time > to;
                }
            });
        };
        showPanels();
        window.addEventListener('scroll', showPanels, { passive: true });

        let stop = null;
        let gone = false;
        import('./showScene')
            .then(({ createShow }) => {
                if (gone) {
                    return;
                }
                stop = createShow({
                    canvas: canvasRef.current,
                    starUrl,
                    products,
                    gates: steps,
                    getTime: readTime,
                    onFront: setFront,
                    onPick: (index) => router.visit(`/products/${products[index].slug}`),
                    onReady: () => setReady(true),
                });
            })
            .catch(() => !gone && onFail());

        return () => {
            gone = true;
            window.removeEventListener('scroll', showPanels);
            stop?.();
        };
        // The stage is built once per visit; new props on a bag update must not restart it.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const panel = (index) => ({
        ref: (node) => {
            panelsRef.current[index] = node;
        },
        'data-on': index === 0,
        // Tabbing into a chapter that is not on screen brings the show to it.
        onFocus: () => {
            if (panelsRef.current[index]?.dataset.on !== 'true') {
                const [from, to] = chapters[index];
                goTo(Math.max(0, (Math.max(0, from) + to) / 2), 'instant');
            }
        },
    });

    return (
        <section ref={rootRef} aria-label="The show" className="relative -mt-20 h-[820svh] max-md:h-[700svh]">
            <div className="sticky top-0 h-svh overflow-clip bg-[#8E0A22] text-ink">
                <canvas ref={canvasRef} aria-hidden="true" className={`absolute inset-0 w-full h-full transition-opacity duration-500 ${ready ? '' : 'opacity-0'}`} />

                <div {...panel(0)} className="ltj-act inset-x-5 sm:inset-x-10 bottom-24 sm:bottom-9 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
                    <h1 className="font-serif text-[clamp(2.9rem,6.6vw,7.5rem)] !leading-none">
                        <span className="ltj-ticket -rotate-2">Dress like</span>
                        <br />
                        <span className="ltj-ticket rotate-1">it’s showtime</span>
                    </h1>
                    <div className="sm:max-w-sm sm:rounded-[2rem] sm:bg-white sm:p-6">
                        <p className="text-lg font-medium max-sm:hidden">
                            New pieces every 45 days, designed with our members and made in small batches.
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                            <Link href="/shop" className="ltj-btn-bronze inline-flex items-center gap-2 px-6 h-13 text-base font-medium">
                                Shop the drop <ArrowRight className="w-4 h-4" aria-hidden="true" />
                            </Link>
                            <button type="button" onClick={() => goTo((RING[0] + RING[1]) / 2)} className="ltj-btn-glass inline-flex items-center gap-2 px-6 h-13 text-base font-medium cursor-pointer">
                                Start the show <ArrowDown className="w-4 h-4" aria-hidden="true" />
                            </button>
                        </div>
                    </div>
                </div>

                <div {...panel(1)} className="ltj-act inset-x-3 sm:inset-x-10 bottom-20 sm:bottom-9 flex flex-wrap items-end justify-between gap-5">
                    <h2 className="font-serif text-[clamp(2.6rem,6vw,6.5rem)] !leading-none max-sm:hidden">
                        <span className="ltj-ticket -rotate-2">Spin the</span>
                        <br />
                        <span className="ltj-ticket rotate-1">rack</span>
                    </h2>
                    {product && (
                        <div className="rounded-[2rem] bg-white p-5 sm:p-6 w-full sm:w-96">
                            <p className="font-serif text-2xl truncate">{product.name}</p>
                            <p className="mt-1 text-lg font-semibold tabular-nums">{formatCurrency(product.price, currency)}</p>
                            <div className="mt-4 flex gap-2">
                                <AddButton product={product} quickAdd={quickAdd} compact={false} />
                                <Link href={`/products/${product.slug}`} className="ltj-btn-glass inline-flex items-center px-5 h-11 text-base font-medium">
                                    See details
                                </Link>
                            </div>
                        </div>
                    )}
                </div>

                {steps.map((step, index) => (
                    <div
                        key={step.title}
                        {...panel(index + 2)}
                        className="ltj-act max-md:inset-x-3 max-md:bottom-20 rounded-[2rem] bg-white p-5 md:p-9 md:left-10 md:top-[54%] md:w-[40vw] md:max-w-[36rem] ltj-act-middle"
                    >
                        <h2 className="font-serif text-[clamp(2.1rem,4.8vw,5.25rem)] !leading-[0.86]">{step.title}</h2>
                        <p className="mt-3 md:mt-5 text-base md:text-lg font-medium max-w-[36ch]">{step.text}</p>
                        {step.extra && <div className="mt-4 md:mt-6 max-md:hidden">{step.extra}</div>}
                        <div className="mt-4 md:mt-7">{step.action}</div>
                    </div>
                ))}

                <a
                    href={`#${nextId}`}
                    className="max-sm:hidden absolute right-10 top-24 h-11 px-5 rounded-full bg-white/90 hover:bg-white inline-flex items-center text-base font-medium"
                >
                    Skip to the shop
                </a>
            </div>
        </section>
    );
}
