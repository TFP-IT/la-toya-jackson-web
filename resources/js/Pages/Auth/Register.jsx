import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import GlassButton from '@/Components/ui/GlassButton';
import AuthShell from '@/Components/ui/AuthShell';

export default function Register() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        country: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/register');
    };

    return (
        <AppLayout>
            <Head title="Create Account" />

            <AuthShell>
                <div className="space-y-8">
                        <div className="mb-8">
                            <h1 className="font-serif font-bold text-5xl ltj-ink">Create Account</h1>
                            <p className="text-base ltj-muted mt-4">
                                Earn 100 LTJ Points after saving your sizing profile.
                            </p>
                        </div>

                        <form onSubmit={submit} className="space-y-4">
                            <div>
                                <label className="block text-base mb-2">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    className="w-full rounded-sm ltj-input-glass px-4 h-13 text-base"
                                    required
                                />
                                {errors.name && <p className="text-sm text-cobalt mt-1">{errors.name}</p>}
                            </div>

                            <div>
                                <label className="block text-base mb-2">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    autoComplete="off"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    className="w-full rounded-sm ltj-input-glass px-4 h-13 text-base"
                                    required
                                />
                                {errors.email && <p className="text-sm text-cobalt mt-1">{errors.email}</p>}
                            </div>

                            <div>
                                <label className="block text-base mb-2">
                                    Country
                                </label>
                                <input
                                    type="text"
                                    value={data.country}
                                    onChange={(e) => setData('country', e.target.value)}
                                    placeholder="e.g. Oman, Bangladesh, UK"
                                    className="w-full rounded-sm ltj-input-glass px-4 h-13 text-base"
                                />
                            </div>

                            <div>
                                <label className="block text-base mb-2">
                                    Password
                                </label>
                                <input
                                    type="password"
                                    autoComplete="new-password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    className="w-full rounded-sm ltj-input-glass px-4 h-13 text-base"
                                    required
                                />
                                {errors.password && <p className="text-sm text-cobalt mt-1">{errors.password}</p>}
                            </div>

                            <div>
                                <label className="block text-base mb-2">
                                    Confirm Password
                                </label>
                                <input
                                    type="password"
                                    autoComplete="new-password"
                                    value={data.password_confirmation}
                                    onChange={(e) => setData('password_confirmation', e.target.value)}
                                    className="w-full rounded-sm ltj-input-glass px-4 h-13 text-base"
                                    required
                                />
                            </div>

                            <GlassButton type="submit" variant="primary" size="lg" disabled={processing} className="w-full mt-2">
                                {processing ? 'Creating Account...' : 'Create Account'}
                            </GlassButton>
                        </form>

                        <div className="mt-6 pt-5 border-t border-dashed border-white/40 text-base ltj-muted">
                            Already a member?{' '}
                            <Link href="/login" className="text-cobalt font-medium hover:underline">
                                Sign In
                            </Link>
                        </div>
                </div>
            </AuthShell>
        </AppLayout>
    );
}
