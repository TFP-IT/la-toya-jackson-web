import { Head } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import GarmentShowcase3DModal from '@/Components/3d/GarmentShowcase3DModal';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import MotionReveal from '@/Components/ui/MotionReveal';
import { Box, Globe2, HeartHandshake, QrCode, ShieldCheck, User } from 'lucide-react';

export default function Passport({ passport }) {
    const [showArtifact, setShowArtifact] = useState(false);

    return (
        <AppLayout>
            <Head title={`Passport · ${passport.qr_code}`} />

            <div className="max-w-2xl mx-auto px-6 py-16 ltj-stage-3d">
                <MotionReveal>
                    <GlassCard variant="prestige" tilt tiltStrength="high" className="p-8 md:p-10">
                        <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#383115]/12">
                            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] ltj-gold-ink">
                                <QrCode className="w-4 h-4" /> Certificate of Authenticity
                            </span>
                            <span
                                className={`inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full border ${
                                    passport.is_authentic
                                        ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                                        : 'bg-rose-500/15 border-rose-400/35 text-rose-200'
                                }`}
                            >
                                <ShieldCheck className="w-3.5 h-3.5" />
                                {passport.is_authentic ? 'Authenticated' : 'Unverified'}
                            </span>
                        </div>

                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                                <h1 className="font-serif text-3xl md:text-4xl ltj-ink">
                                    {passport.product?.name}
                                </h1>
                                <p className="text-xs font-mono ltj-gold-ink mt-1.5">
                                    {passport.qr_code} · {passport.product?.sku}
                                </p>
                            </div>
                            <GlassButton type="button" variant="glass" size="sm" onClick={() => setShowArtifact(true)}>
                                <Box className="w-3.5 h-3.5 ltj-gold-ink" /> View 3D Seal
                            </GlassButton>
                        </div>

                        <div className="mt-8 space-y-3 text-sm">
                            <div className="rounded-sm ltj-glass-well p-4 flex justify-between items-center transition-colors">
                                <span className="ltj-muted flex items-center gap-2">
                                    <Globe2 className="w-4 h-4 ltj-gold-ink" /> Origin
                                </span>
                                <span className="ltj-ink font-medium">{passport.origin_country}</span>
                            </div>
                            <div className="rounded-sm ltj-glass-well p-4 flex justify-between items-center transition-colors">
                                <span className="ltj-muted flex items-center gap-2">
                                    <User className="w-4 h-4 ltj-gold-ink" /> Designer
                                </span>
                                <span className="ltj-ink font-medium">
                                    {passport.designer?.name || 'LTJ Studio'}
                                </span>
                            </div>
                            <div className="rounded-sm ltj-glass-well p-4 flex justify-between items-center transition-colors">
                                <span className="ltj-muted">RFID UID</span>
                                <span className="font-mono text-xs ltj-ink">{passport.rfid_uid || '—'}</span>
                            </div>
                            <div className="rounded-sm ltj-glass-well p-4 flex justify-between items-center transition-colors">
                                <span className="ltj-muted">NFC Token</span>
                                <span className="font-mono text-xs ltj-ink">{passport.nfc_token || '—'}</span>
                            </div>
                            {passport.order?.humanity_contribution_id && (
                                <div className="rounded-sm bg-emerald-500/15 border border-emerald-400/30 p-4 flex justify-between items-center">
                                    <span className="text-emerald-200 flex items-center gap-2">
                                        <HeartHandshake className="w-4 h-4" /> Humanity Impact
                                    </span>
                                    <span className="font-mono text-xs text-emerald-100">
                                        {passport.order.humanity_contribution_id}
                                    </span>
                                </div>
                            )}
                        </div>
                    </GlassCard>
                </MotionReveal>
            </div>

            <GarmentShowcase3DModal
                open={showArtifact}
                onClose={() => setShowArtifact(false)}
                item={{
                    badge: '3D Digital Provenance Seal',
                    title: passport.product?.name,
                    subtitle: `${passport.qr_code} · Verified Origin: ${passport.origin_country}`,
                    tier: 'passport',
                    isVerified: passport.is_authentic,
                    specs: [
                        ['Origin', passport.origin_country || 'Italy'],
                        ['Designer', passport.designer?.name || 'LTJ Studio'],
                        ['RFID UID', passport.rfid_uid || '—'],
                        ['NFC Token', passport.nfc_token || '—'],
                    ],
                }}
            />
        </AppLayout>
    );
}
