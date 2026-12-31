import { Head } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import ProductViewsModal from '@/Components/shop/ProductViewsModal';
import { ShieldCheck } from 'lucide-react';

export default function Passport({ passport }) {
    const [showArtifact, setShowArtifact] = useState(false);

    const photo = passport.product?.thumbnail_url || passport.product?.image_url || null;
    const facts = [
        ['Passport', passport.qr_code],
        ['SKU', passport.product?.sku || '—'],
        ['Origin', passport.origin_country || '—'],
        ['Designer', passport.designer?.name || 'LTJ Studio'],
        ['RFID UID', passport.rfid_uid || '—'],
        ['NFC token', passport.nfc_token || '—'],
        ...(passport.order?.humanity_contribution_id
            ? [['Garment given', passport.order.humanity_contribution_id]]
            : []),
    ];

    return (
        <AppLayout>
            <Head title={`Passport · ${passport.qr_code}`} />

            <div className="ltj-page py-7 sm:py-10 grid lg:grid-cols-2 gap-10">
                <button
                    type="button"
                    onClick={() => setShowArtifact(true)}
                    className="relative cursor-pointer aspect-[4/5] max-h-[46rem] w-full rounded-3xl overflow-hidden bg-fog"
                    aria-label={`See photos of ${passport.product?.name || 'this piece'}`}
                >
                    {photo && (
                        <img
                            src={photo}
                            alt={passport.product?.name || ''}
                            className="w-full h-full object-cover"
                        />
                    )}
                    <span className="absolute left-4 bottom-4 rounded-full bg-white text-ink px-4 py-2.5 text-base font-medium">See photos and details</span>
                </button>

                <div className="flex flex-col justify-center lg:pl-6">
                    <p className={`self-start inline-flex items-center gap-2 px-4 py-2 rounded-full text-base font-medium ${passport.is_authentic ? 'ltj-badge-emerald' : 'ltj-badge-rose'}`}>
                        <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                        {passport.is_authentic ? 'This piece is authentic' : 'This piece is not verified'}
                    </p>
                    <h1 className="mt-4 font-serif text-4xl sm:text-5xl">
                        {passport.product?.name}
                    </h1>
                    <dl className="mt-10 text-lg border-t border-ink/12">
                        {facts.map(([label, value]) => (
                            <div key={label} className="flex justify-between gap-6 py-3.5 border-b border-ink/20">
                                <dt>{label}</dt>
                                <dd className="font-medium text-right break-all">{value}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </div>

            <ProductViewsModal
                open={showArtifact}
                onClose={() => setShowArtifact(false)}
                item={{
                    title: passport.product?.name,
                    product: passport.product,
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
