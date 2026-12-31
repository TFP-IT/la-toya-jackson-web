import { Link, usePage } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import AddButton from '@/Components/shop/AddButton';
import { formatCurrency } from '@/lib/formatCurrency';

const VISIBLE = 3;
const GROUNDS = ['#FF7DB0', '#FFC629', '#5FDDD8', '#FF9A4D', '#9DB4FF', '#7FE5AF'];

/**
 * A curved rack of real products. Drag, use the arrows or tap a piece to bring
 * it to the front; whatever is in front can be bought right there.
 */
export default function ProductRack({ products, quickAdd, title = null }) {
    const { currency } = usePage().props;
    const [front, setFront] = useState(0);
    const [previous, setPrevious] = useState(0);
    const [drag, setDrag] = useState(0);
    const stageRef = useRef(null);
    const start = useRef(null);
    const moved = useRef(false);
    const stepWidth = useRef(240);
    const total = products.length;

    useEffect(() => {
        const measure = () => {
            stepWidth.current = (stageRef.current?.querySelector('[data-card]')?.offsetWidth || 260) * 0.86;
        };
        measure();
        window.addEventListener('resize', measure);
        return () => window.removeEventListener('resize', measure);
    }, []);

    const show = (index) => {
        setPrevious(front);
        setFront(index);
    };
    const go = (delta) => show((front + delta + total) % total);

    // Shortest way round the loop, so the rack never runs out.
    const offsetOf = (index) => {
        let offset = index - front;
        if (offset > total / 2) {
            offset -= total;
        }
        if (offset < -total / 2) {
            offset += total;
        }
        return offset + drag;
    };

    const onPointerDown = (e) => {
        start.current = e.clientX;
        moved.current = false;
    };

    const onPointerMove = (e) => {
        if (start.current === null) {
            return;
        }
        const distance = e.clientX - start.current;
        if (Math.abs(distance) > 6 && !moved.current) {
            moved.current = true;
            stageRef.current?.setPointerCapture?.(e.pointerId);
        }
        if (moved.current) {
            setDrag(distance / stepWidth.current);
        }
    };

    const endDrag = () => {
        if (start.current === null) {
            return;
        }
        start.current = null;
        const steps = Math.abs(drag) < 0.18 ? 0 : Math.round(drag) || Math.sign(drag);
        setDrag(0);
        if (steps !== 0) {
            go(-steps);
        }
    };

    const onKeyDown = (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            go(e.key === 'ArrowLeft' ? -1 : 1);
        }
    };

    const product = products[front];
    const arrow = 'ltj-btn-glass w-12 h-12 shrink-0 inline-flex items-center justify-center cursor-pointer';

    return (
        <div
            className="relative isolate overflow-hidden rounded-[2.25rem] text-ink pt-8 sm:pt-12 pb-8"
            style={{ backgroundColor: GROUNDS[previous % GROUNDS.length] }}
            role="group" aria-roledescription="carousel" aria-label="Featured pieces" onKeyDown={onKeyDown}>
            {/* The new colour bursts out from behind the piece in front. */}
            <div key={front} className="ltj-flood absolute inset-0 -z-10" style={{ backgroundColor: GROUNDS[front % GROUNDS.length] }} aria-hidden="true" />
            {title && <h2 className="px-6 sm:px-10 font-serif text-[clamp(2.6rem,7vw,6.5rem)] !leading-[0.88]">{title}</h2>}
            <div
                ref={stageRef}
                className="relative h-[22rem] sm:h-[30rem] mt-2 overflow-hidden touch-pan-y select-none cursor-grab active:cursor-grabbing"
                style={{ perspective: '1300px' }}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
            >
                {products.map((item, index) => {
                    const offset = offsetOf(index);
                    const distance = Math.abs(offset);
                    const side = Math.max(-1, Math.min(1, offset));
                    return (
                        <button
                            key={item.id}
                            data-card
                            type="button"
                            tabIndex={-1}
                            aria-hidden="true"
                            onClick={() => {
                                if (!moved.current) {
                                    show(index);
                                }
                            }}
                            className="absolute left-1/2 top-3 bottom-5 aspect-[4/5] rounded-[2rem] overflow-hidden bg-white cursor-[inherit]"
                            style={{
                                transform: `translateX(calc(-50% + ${offset * 86}%)) translateZ(${-Math.min(distance, VISIBLE) * 110}px) rotateY(${side * -32}deg)`,
                                opacity: distance > VISIBLE + 0.4 ? 0 : 1,
                                zIndex: 20 - Math.round(distance * 2),
                                transition: drag ? 'none' : 'transform 520ms cubic-bezier(0.22,1,0.36,1), opacity 300ms',
                            }}
                        >
                            <img
                                src={item.gallery_urls?.[0] || item.thumbnail_url || item.image_url}
                                alt=""
                                draggable={false}
                                className="w-full h-full object-cover"
                            />
                        </button>
                    );
                })}
            </div>

            <div className="flex items-center justify-between sm:justify-center gap-3 sm:gap-8 px-4">
                <button type="button" onClick={() => go(-1)} aria-label="Previous piece" className={arrow}>
                    <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="min-w-0 sm:w-[30rem] text-center" aria-live="polite">
                    <Link href={`/products/${product.slug}`} className="block text-xl sm:text-3xl font-serif truncate hover:underline underline-offset-4">
                        {product.name}
                    </Link>
                    <p className="mt-0.5 text-lg font-semibold tabular-nums">
                        {formatCurrency(product.final_price ?? product.base_price, currency)}
                    </p>
                </div>
                <button type="button" onClick={() => go(1)} aria-label="Next piece" className={arrow}>
                    <ChevronRight className="w-5 h-5" />
                </button>
            </div>
            <div className="mt-4 flex justify-center gap-2">
                <AddButton product={product} quickAdd={quickAdd} compact={false} />
                <Link href={`/products/${product.slug}`} className="ltj-btn-glass inline-flex items-center px-5 h-11 text-base font-medium">
                    See details
                </Link>
            </div>
        </div>
    );
}
