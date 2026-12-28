import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Rotate3d } from 'lucide-react';
import ProductVisualStage from '@/Components/ui/ProductVisualStage';

const DEFAULT_ANGLES = [
    { deg: '0°', label: 'Front' },
    { deg: '90°', label: 'Side' },
    { deg: '180°', label: 'Back' },
    { deg: '270°', label: 'Detail' },
];

export default function Product360Viewer({
    product,
    heightClass = 'h-[380px] sm:h-[460px]',
    badge = null,
    autoSpinDefault = false,
}) {
    const gallery = Array.isArray(product?.gallery_urls) && product.gallery_urls.length > 0
        ? product.gallery_urls
        : product?.thumbnail_url
            ? [product.thumbnail_url]
            : [];

    const [frameIndex, setFrameIndex] = useState(0);
    const [autoSpin, setAutoSpin] = useState(autoSpinDefault && gallery.length > 1);
    const [isDragging, setIsDragging] = useState(false);
    const dragStartX = useRef(null);
    const dragStartFrame = useRef(0);

    useEffect(() => {
        setFrameIndex(0);
        setAutoSpin(autoSpinDefault && gallery.length > 1);
    }, [product?.id, gallery.length, autoSpinDefault]);

    useEffect(() => {
        if (!autoSpin || gallery.length <= 1 || isDragging) {
            return undefined;
        }
        const timer = window.setInterval(() => {
            setFrameIndex((prev) => (prev + 1) % gallery.length);
        }, 1250);
        return () => window.clearInterval(timer);
    }, [autoSpin, gallery.length, isDragging]);

    if (gallery.length === 0) {
        return <ProductVisualStage product={product} heightClass={heightClass} badge={badge} />;
    }

    const total = gallery.length;
    const currentUrl = gallery[frameIndex % total];
    const angleMeta = DEFAULT_ANGLES[frameIndex % DEFAULT_ANGLES.length];

    const stepFrame = (delta) => {
        setAutoSpin(false);
        setFrameIndex((prev) => (prev + delta + total) % total);
    };

    const handlePointerDown = (e) => {
        if (total <= 1) {
            return;
        }
        setAutoSpin(false);
        setIsDragging(true);
        dragStartX.current = e.clientX;
        dragStartFrame.current = frameIndex;
        e.currentTarget.setPointerCapture?.(e.pointerId);
    };

    const handlePointerMove = (e) => {
        if (!isDragging || dragStartX.current === null || total <= 1) {
            return;
        }
        const dx = e.clientX - dragStartX.current;
        const steps = Math.round(dx / 55);
        const next = ((dragStartFrame.current - steps) % total + total) % total;
        if (next !== frameIndex) {
            setFrameIndex(next);
        }
    };

    const handlePointerUp = () => {
        setIsDragging(false);
        dragStartX.current = null;
    };

    const handleKeyDown = (e) => {
        if (total <= 1) {
            return;
        }
        if (e.key === 'ArrowLeft') {
            e.preventDefault();
            stepFrame(-1);
        } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            stepFrame(1);
        }
    };

    return (
        <div className="space-y-3">
            <div
                tabIndex={0}
                role="region"
                aria-label={`${product?.name || 'Product'} 360 degree view`}
                onKeyDown={handleKeyDown}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className={`relative w-full ${heightClass} rounded-[26px] overflow-hidden select-none border border-[#2E2118]/12 bg-[#F6ECE4] shadow-[0_18px_45px_rgba(46,33,24,0.12)] focus:outline-none focus:ring-2 focus:ring-[#D5AA52]/60 ${
                    total > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : ''
                }`}
            >
                <img
                    src={currentUrl}
                    alt={`${product?.name || 'Garment'} — ${angleMeta.label} (${angleMeta.deg})`}
                    draggable={false}
                    className="w-full h-full object-cover object-center transition-opacity duration-200 pointer-events-none"
                />

                {badge && (
                    <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#383115]/84 border border-[#E7C888]/45 backdrop-blur-md text-[#F6E3A6] font-mono text-[10px] font-semibold uppercase tracking-[0.18em] shadow-[0_0_14px_rgba(213,170,82,0.22)]">
                        {badge}
                    </span>
                )}

                {total > 1 && (
                    <>
                        <div className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 backdrop-blur-md border border-[#2E2118]/12 text-[#2E2118] font-mono text-[10px] font-semibold tracking-wider shadow-xs">
                            <Rotate3d className="w-3.5 h-3.5 text-[#C40A20]" />
                            {angleMeta.deg} · {angleMeta.label}
                        </div>

                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                stepFrame(-1);
                            }}
                            aria-label="Previous angle"
                            className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 hover:bg-white backdrop-blur-md border border-[#2E2118]/15 flex items-center justify-center text-[#2E2118] shadow-sm transition cursor-pointer"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>

                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                stepFrame(1);
                            }}
                            aria-label="Next angle"
                            className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 hover:bg-white backdrop-blur-md border border-[#2E2118]/15 flex items-center justify-center text-[#2E2118] shadow-sm transition cursor-pointer"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>

                        <div className="absolute bottom-4 inset-x-4 flex items-center justify-between gap-3">
                            <span className="px-3 py-1 rounded-full bg-[#383115]/76 border border-[#E7C888]/30 backdrop-blur-md text-[#FAF5E4] font-mono text-[10px] tracking-wider">
                                Drag left / right to rotate 360°
                            </span>
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setAutoSpin((s) => !s);
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#383115] hover:bg-[#4F451D] border border-[#E7C888]/45 text-[#F6E3A6] font-mono text-[10px] font-semibold uppercase tracking-wider shadow-[0_0_16px_rgba(213,170,82,0.24)] transition cursor-pointer"
                            >
                                {autoSpin ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                                {autoSpin ? 'Pause Spin' : 'Auto Spin'}
                            </button>
                        </div>
                    </>
                )}
            </div>

            {total > 1 && (
                <div className="grid grid-cols-4 gap-2.5">
                    {gallery.map((url, idx) => {
                        const meta = DEFAULT_ANGLES[idx % DEFAULT_ANGLES.length];
                        const active = idx === frameIndex;
                        return (
                            <button
                                key={`${url}-${idx}`}
                                type="button"
                                onClick={() => {
                                    setAutoSpin(false);
                                    setFrameIndex(idx);
                                }}
                                className={`group relative rounded-2xl overflow-hidden border transition cursor-pointer bg-white ${
                                    active
                                        ? 'border-[#C40A20] ring-2 ring-[#C40A20]/25 shadow-sm'
                                        : 'border-[#2E2118]/12 opacity-75 hover:opacity-100'
                                }`}
                            >
                                <div className="aspect-[4/5] w-full overflow-hidden">
                                    <img
                                        src={url}
                                        alt={`${meta.label} thumbnail`}
                                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                    />
                                </div>
                                <div className="px-2 py-1 text-center font-mono text-[9px] uppercase tracking-wider font-semibold text-[#2E2118] bg-white/95 border-t border-[#2E2118]/8">
                                    {meta.deg} {meta.label}
                                </div>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
