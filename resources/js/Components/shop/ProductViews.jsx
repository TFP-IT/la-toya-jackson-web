import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

/** All photos of a product: drag, arrow keys, buttons or thumbnails. */
export default function ProductViews({ product, heightClass = 'aspect-square lg:aspect-[8/7]', onOpen = null }) {
    const gallery =
        Array.isArray(product?.gallery_urls) && product.gallery_urls.length > 0
            ? product.gallery_urls
            : [product?.thumbnail_url || product?.image_url].filter(Boolean);

    const [index, setIndex] = useState(0);
    const dragStart = useRef(null);
    const total = gallery.length;

    useEffect(() => setIndex(0), [product?.id]);

    if (total === 0) {
        return (
            <div className={`${heightClass} rounded-3xl bg-fog flex items-center justify-center p-6 text-lg text-muted`}>
                {product?.name}
            </div>
        );
    }

    const step = (delta) => setIndex((prev) => (prev + delta + total) % total);

    const onKeyDown = (e) => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault();
            step(e.key === 'ArrowLeft' ? -1 : 1);
        }
    };

    const onPointerUp = (e) => {
        if (dragStart.current === null) {
            return;
        }
        const moved = e.clientX - dragStart.current;
        dragStart.current = null;
        if (Math.abs(moved) > 40) {
            step(moved > 0 ? -1 : 1);
        }
    };

    const arrow = 'absolute top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white text-ink flex items-center justify-center cursor-pointer';

    return (
        <div>
            <div
                tabIndex={0}
                role="group"
                aria-label={`Photos of ${product?.name || 'this piece'}`}
                onKeyDown={onKeyDown}
                onPointerDown={(e) => {
                    dragStart.current = e.clientX;
                }}
                onPointerUp={onPointerUp}
                className={`relative overflow-hidden rounded-3xl bg-fog select-none touch-pan-y ${heightClass} ${total > 1 ? 'cursor-grab active:cursor-grabbing' : ''}`}
            >
                <img
                    key={gallery[index]}
                    src={gallery[index]}
                    alt={`${product?.name || 'Garment'}, photo ${index + 1} of ${total}`}
                    draggable={false}
                    className="w-full h-full object-cover ltj-tick-in"
                />
                {onOpen && (
                    <button type="button" onClick={onOpen} aria-label="Open larger photos" className={`${arrow} !top-3 !translate-y-0 right-3`}>
                        <Maximize2 className="w-5 h-5" />
                    </button>
                )}
                {total > 1 && (
                    <>
                        <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className={`${arrow} left-3`}>
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button type="button" onClick={() => step(1)} aria-label="Next photo" className={`${arrow} right-3`}>
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </>
                )}
            </div>

            {total > 1 && (
                <div className="mt-2 flex gap-2.5 overflow-x-auto p-1">
                    {gallery.map((url, i) => (
                        <button
                            key={`${url}-${i}`}
                            type="button"
                            onClick={() => setIndex(i)}
                            aria-label={`Photo ${i + 1}`}
                            aria-current={i === index}
                            className={`w-18 aspect-square rounded-xl overflow-hidden shrink-0 cursor-pointer ${
                                i === index ? 'ring-2 ring-cobalt ring-offset-2' : 'opacity-70 hover:opacity-100'
                            }`}
                        >
                            <img src={url} alt="" className="w-full h-full object-cover" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
