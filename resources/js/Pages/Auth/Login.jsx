import { Head, Link, useForm } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import MotionReveal from '@/Components/ui/MotionReveal';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        email: 'creator@ltjfashion.com',
        password: 'password',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <AppLayout>
            <Head title="Sign In" />

            <div className="max-w-md mx-auto px-6 py-20">
                <MotionReveal>
                    <GlassCard variant="prestige" tilt className="p-8 md:p-9">
                        <div className="mb-8">
                            <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#E7C888]">
                                Member Access
                            </span>
                            <h1 className="font-serif text-3xl text-[#F5EFE6] mt-1">Sign In</h1>
                            <p className="text-xs text-[#B4ADA2] mt-1.5">
                                Manage your orders, design submissions, store credits, and exchanges.
                            </p>
                        </div>

                        <form onSubmit={submit} className="space-y-4">
                            <div>
                                <label className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#B4ADA2] mb-1.5">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    className="w-full rounded-xl ltj-input-glass px-4 py-2.5 text-sm"
                                    required
                                />
                                {errors.email && <p className="text-xs text-rose-300 mt-1">{errors.email}</p>}
                            </div>

                            <div>
                                <label className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#B4ADA2] mb-1.5">
                                    Password
                                </label>
                                <input
                                    type="password"
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    className="w-full rounded-xl ltj-input-glass px-4 py-2.5 text-sm"
                                    required
                                />
                                {errors.password && <p className="text-xs text-rose-300 mt-1">{errors.password}</p>}
                            </div>

                            <GlassButton type="submit" variant="primary" size="lg" disabled={processing} className="w-full mt-2">
                                {processing ? 'Signing In...' : 'Sign In'}
                            </GlassButton>
                        </form>

                        <div className="mt-6 pt-5 border-t border-white/10 text-center text-xs text-[#B4ADA2] space-y-2">
                            <div>
                                Demo account: <span className="font-mono text-[#E7C888]">creator@ltjfashion.com</span> /{' '}
                                <span className="font-mono text-[#F5EFE6]">password</span>
                            </div>
                            <div>
                                New member?{' '}
                                <Link href="/register" className="text-[#E7C888] font-medium hover:underline">
                                    Create an Account
                                </Link>
                            </div>
                        </div>
                    </GlassCard>
                </MotionReveal>
            </div>
        </AppLayout>
    );
}
