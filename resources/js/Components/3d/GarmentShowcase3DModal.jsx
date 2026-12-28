import { lazy, Suspense, useState } from 'react';
import { Box, Rotate3d, ShieldCheck } from 'lucide-react';
import GlassModal from '@/Components/ui/GlassModal';
import Product360Viewer from '@/Components/shop/Product360Viewer';

const HeroArtifact3D = lazy(() => import('@/Components/3d/HeroArtifact3D'));

export default function GarmentShowcase3DModal({ open, onClose, item }) {
    const has360 = Boolean(item?.product?.gallery_urls?.length > 1);
    const [mode, setMode] = useState(has360 ? '360' : 'webgl');

    if (!open || !item) {
        return null;
    }

    const isEmerald = Boolean(item.isVerified || item.tier === 'passport');
    const activeMode = has360 ? mode : 'webgl';

    return (
        <GlassModal
            open={open}
            onClose={onClose}
            badge={item.badge || '3D Glass Artifact'}
            badgeIcon={ShieldCheck}
            badgeTone={isEmerald ? 'emerald' : 'bronze'}
            title={item.title}
            subtitle={item.subtitle}
            maxWidth="max-w-xl"
        >
            {has360 && (
                <div className="mt-4 inline-flex items-center gap-1 rounded-full ltj-glass-well p-1">
                    <button
                        type="button"
                        onClick={() => setMode('360')}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-wider transition cursor-pointer ${
                            activeMode === '360'
                                ? 'bg-[#2E2118] text-[#E7C888] font-semibold shadow-sm'
                                : 'ltj-muted hover:ltj-ink'
                        }`}
                    >
                        <Rotate3d className="w-3.5 h-3.5" /> 360° Studio
                    </button>
                    <button
                        type="button"
                        onClick={() => setMode('webgl')}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-wider transition cursor-pointer ${
                            activeMode === 'webgl'
                                ? 'bg-[#2E2118] text-[#E7C888] font-semibold shadow-sm'
                                : 'ltj-muted hover:ltj-ink'
                        }`}
                    >
                        <Box className="w-3.5 h-3.5" /> 3D Glass
                    </button>
                </div>
            )}

            {activeMode === '360' && has360 ? (
                <div className="mt-4">
                    <Product360Viewer product={item.product} heightClass="h-[340px]" autoSpinDefault />
                </div>
            ) : (
                <div className="mt-5 rounded-2xl border border-[#E7C888]/42 bg-[#2A240E]/92 p-3 shadow-[inset_0_2px_18px_rgba(36,31,12,0.45),0_0_24px_rgba(213,170,82,0.16)]">
                    <Suspense
                        fallback={
                            <div className="h-52 flex items-center justify-center font-mono text-xs text-[#E7C888]/75">
                                Initializing WebGL Atelier Stage...
                            </div>
                        }
                    >
                        <HeroArtifact3D
                            accentColor={0xe6c46d}
                            secondaryColor={isEmerald ? 0x10b981 : 0xc40a20}
                        />
                    </Suspense>
                </div>
            )}

            {item.specs?.length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                    {item.specs.map(([label, val]) => (
                        <div key={label} className="ltj-glass-well rounded-xl p-3">
                            <div className="font-mono text-[10px] uppercase tracking-wider ltj-muted">
                                {label}
                            </div>
                            <div className="ltj-ink font-medium mt-0.5 truncate">{val}</div>
                        </div>
                    ))}
                </div>
            )}
        </GlassModal>
    );
}
