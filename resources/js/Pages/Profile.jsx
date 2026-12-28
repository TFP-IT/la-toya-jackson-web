import { Head, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import MotionReveal from '@/Components/ui/MotionReveal';
import { Ruler, UserCheck } from 'lucide-react';

export default function Profile({ profile, measurement }) {
    const { data, setData, put, processing, errors } = useForm({
        name: profile?.name || '',
        phone: profile?.phone || '',
        country: profile?.country || '',
        chest: measurement?.chest || '',
        waist: measurement?.waist || '',
        hips: measurement?.hips || '',
        height: measurement?.height || '',
        fit_preference: measurement?.fit_preference || 'regular',
    });

    const submit = (e) => {
        e.preventDefault();
        put('/profile');
    };

    return (
        <AppLayout>
            <Head title="Profile & Measurements" />

            <div className="max-w-3xl mx-auto px-6 py-16">
                <div className="mb-8">
                    <span className="font-mono text-[10px] uppercase tracking-[0.24em] ltj-gold-ink">
                        Personal Sizing
                    </span>
                    <h1 className="mt-2 font-serif text-4xl ltj-ink">Profile & Body Measurements</h1>
                    <p className="mt-2 text-sm ltj-muted">
                        Add your country and height to receive a one-time{' '}
                        <strong className="ltj-gold-ink">100 LTJ Points</strong> welcome credit.
                    </p>
                </div>

                <MotionReveal>
                    <GlassCard variant="elevated" className="p-8">
                        <form onSubmit={submit} className="space-y-8">
                            <div>
                                <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] ltj-gold-ink flex items-center gap-2 mb-4">
                                    <UserCheck className="w-4 h-4" /> Contact Details
                                </h2>
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs ltj-muted mb-1.5">Full Name</label>
                                        <input
                                            type="text"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            className="w-full rounded-sm ltj-input-glass px-4 py-2.5 text-sm"
                                            required
                                        />
                                        {errors.name && <p className="text-xs text-rose-300 mt-1">{errors.name}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-xs ltj-muted mb-1.5">Phone</label>
                                        <input
                                            type="text"
                                            value={data.phone}
                                            onChange={(e) => setData('phone', e.target.value)}
                                            className="w-full rounded-sm ltj-input-glass px-4 py-2.5 text-sm"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-xs ltj-muted mb-1.5">Country</label>
                                        <input
                                            type="text"
                                            value={data.country}
                                            onChange={(e) => setData('country', e.target.value)}
                                            className="w-full rounded-sm ltj-input-glass px-4 py-2.5 text-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="border-t border-[#383115]/12 pt-6">
                                <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] ltj-gold-ink flex items-center gap-2 mb-4">
                                    <Ruler className="w-4 h-4" /> Body Measurements (cm)
                                </h2>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {['chest', 'waist', 'hips', 'height'].map((field) => (
                                        <div key={field}>
                                            <label className="block text-xs capitalize ltj-muted mb-1.5">{field}</label>
                                            <input
                                                type="number"
                                                step="0.1"
                                                value={data[field]}
                                                onChange={(e) => setData(field, e.target.value)}
                                                className="w-full rounded-sm ltj-input-glass px-3 py-2.5 text-sm font-mono"
                                            />
                                        </div>
                                    ))}
                                </div>
                                <div className="mt-4">
                                    <label className="block text-xs ltj-muted mb-1.5">Fit Preference</label>
                                    <select
                                        value={data.fit_preference}
                                        onChange={(e) => setData('fit_preference', e.target.value)}
                                        className="w-full rounded-sm ltj-input-glass px-4 py-2.5 text-sm"
                                    >
                                        {['slim', 'tailored', 'regular', 'relaxed', 'oversized'].map((fit) => (
                                            <option key={fit} value={fit}>
                                                {fit.charAt(0).toUpperCase() + fit.slice(1)}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="flex justify-end pt-2">
                                <GlassButton type="submit" variant="primary" size="lg" disabled={processing}>
                                    {processing ? 'Saving...' : 'Save Measurements'}
                                </GlassButton>
                            </div>
                        </form>
                    </GlassCard>
                </MotionReveal>
            </div>
        </AppLayout>
    );
}
