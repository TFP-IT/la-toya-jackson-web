import { lazy, Suspense } from 'react';
import { ShieldCheck } from 'lucide-react';
import GlassModal from '@/Components/ui/GlassModal';

const HeroArtifact3D = lazy(() => import('@/Components/3d/HeroArtifact3D'));

export default function GarmentShowcase3DModal({ open, onClose, item }) {
    if (!open || !item) {
        return null;
    }

    const isEmerald = Boolean(item.isVerified || item.tier === 'passport');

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
            <div className="mt-5 rounded-2xl border border-[#E7C888]/30 bg-[#0A0A0E]/90 p-3 shadow-[inset_0_2px_16px_rgba(0,0,0,0.85)]">
                <Suspense
                    fallback={
                        <div className="h-52 flex items-center justify-center font-mono text-xs text-[#E7C888]/75">
                            Initializing WebGL Atelier Stage...
                        </div>
                    }
                >
                    <HeroArtifact3D
                        accentColor={isEmerald ? 0x34d399 : 0xe7c888}
                        secondaryColor={isEmerald ? 0xe7c888 : 0x10b981}
                    />
                </Suspense>
            </div>

            {item.specs?.length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                    {item.specs.map(([label, val]) => (
                        <div key={label} className="ltj-glass-well rounded-xl p-3">
                            <div className="font-mono text-[10px] uppercase tracking-wider text-[#B4ADA2]">
                                {label}
                            </div>
                            <div className="text-[#F5EFE6] font-medium mt-0.5 truncate">{val}</div>
                        </div>
                    ))}
                </div>
            )}
        </GlassModal>
    );
}
