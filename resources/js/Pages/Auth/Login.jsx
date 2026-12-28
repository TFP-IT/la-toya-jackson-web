import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { KeyRound, Mail, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import MotionReveal from '@/Components/ui/MotionReveal';

export default function Login() {
    const { flash } = usePage().props;
    const [mode, setMode] = useState('otp');
    const [otpEmail, setOtpEmail] = useState(flash?.otp_sent_email || 'creator@ltjfashion.com');
    const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
    const [cooldown, setCooldown] = useState(flash?.otp_sent_email ? 30 : 0);
    const [sendingOtp, setSendingOtp] = useState(false);
    const [verifyingOtp, setVerifyingOtp] = useState(false);
    const digitRefs = useRef([]);

    const { data, setData, post, processing, errors } = useForm({
        email: 'creator@ltjfashion.com',
        password: 'password',
        remember: false,
    });

    const otpSentEmail = flash?.otp_sent_email;
    const demoOtpPreview = flash?.demo_otp_preview;

    useEffect(() => {
        if (otpSentEmail) {
            setMode('otp');
            setOtpEmail(otpSentEmail);
            setCooldown(30);
            setTimeout(() => digitRefs.current[0]?.focus(), 50);
        }
    }, [otpSentEmail]);

    useEffect(() => {
        if (cooldown <= 0) {
            return undefined;
        }
        const timer = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
        return () => clearTimeout(timer);
    }, [cooldown]);

    const submitPassword = (e) => {
        e.preventDefault();
        post('/login');
    };

    const requestOtp = (e) => {
        e?.preventDefault();
        if (!otpEmail.trim()) {
            return;
        }
        setSendingOtp(true);
        router.post(
            '/login/otp/send',
            { email: otpEmail.trim() },
            {
                preserveScroll: true,
                onFinish: () => setSendingOtp(false),
            }
        );
    };

    const verifyOtp = (e) => {
        e?.preventDefault();
        const code = otpDigits.join('');
        if (code.length !== 6) {
            return;
        }
        setVerifyingOtp(true);
        router.post(
            '/login/otp/verify',
            { email: otpEmail.trim(), code },
            {
                preserveScroll: true,
                onFinish: () => setVerifyingOtp(false),
            }
        );
    };

    const handleDigitChange = (idx, value) => {
        const cleaned = value.replace(/\D/g, '');
        if (cleaned.length > 1) {
            const next = [...otpDigits];
            cleaned
                .slice(0, 6)
                .split('')
                .forEach((ch, offset) => {
                    if (idx + offset < 6) {
                        next[idx + offset] = ch;
                    }
                });
            setOtpDigits(next);
            const focusIdx = Math.min(5, idx + cleaned.length);
            digitRefs.current[focusIdx]?.focus();
            return;
        }

        const next = [...otpDigits];
        next[idx] = cleaned;
        setOtpDigits(next);
        if (cleaned && idx < 5) {
            digitRefs.current[idx + 1]?.focus();
        }
    };

    const handleDigitKeyDown = (idx, e) => {
        if (e.key === 'Backspace' && !otpDigits[idx] && idx > 0) {
            digitRefs.current[idx - 1]?.focus();
        }
    };

    const fillDemoOtp = () => {
        if (!demoOtpPreview) {
            return;
        }
        setOtpDigits(String(demoOtpPreview).slice(0, 6).split(''));
    };

    return (
        <AppLayout>
            <Head title="Sign In" />

            <div className="max-w-md mx-auto px-6 py-16 md:py-20">
                <MotionReveal>
                    <GlassCard variant="prestige" tilt className="p-8 md:p-9 space-y-6">
                        <div>
                            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#E7C888] flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5" /> Sign In and Shine
                            </span>
                            <h1 className="font-serif text-3xl text-[#F5EFE6] mt-1.5">
                                {mode === 'otp' ? 'Log in or sign up' : 'Password Sign In'}
                            </h1>
                            <p className="text-xs text-[#B4ADA2] mt-1.5">
                                {mode === 'otp'
                                    ? 'No password needed. We will email you a 6-digit verification code.'
                                    : 'Access your orders, Backstage pass, store credits, and addresses.'}
                            </p>
                        </div>

                        {/* Auth Mode Switch */}
                        <div className="grid grid-cols-2 gap-1.5 rounded-full ltj-glass-well p-1">
                            <button
                                type="button"
                                onClick={() => setMode('otp')}
                                className={`py-2 rounded-full text-[11px] font-medium uppercase tracking-[0.14em] transition cursor-pointer flex items-center justify-center gap-1.5 ${
                                    mode === 'otp'
                                        ? 'ltj-btn-primary font-semibold'
                                        : 'text-[#B4ADA2] hover:text-[#F5EFE6]'
                                }`}
                            >
                                <Mail className="w-3.5 h-3.5" /> Email Code
                            </button>
                            <button
                                type="button"
                                onClick={() => setMode('password')}
                                className={`py-2 rounded-full text-[11px] font-medium uppercase tracking-[0.14em] transition cursor-pointer flex items-center justify-center gap-1.5 ${
                                    mode === 'password'
                                        ? 'ltj-btn-primary font-semibold'
                                        : 'text-[#B4ADA2] hover:text-[#F5EFE6]'
                                }`}
                            >
                                <KeyRound className="w-3.5 h-3.5" /> Password
                            </button>
                        </div>

                        {mode === 'otp' ? (
                            <div className="space-y-4">
                                <form onSubmit={requestOtp} className="space-y-3">
                                    <div>
                                        <label className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#B4ADA2] mb-1.5">
                                            Email address
                                        </label>
                                        <input
                                            type="email"
                                            value={otpEmail}
                                            onChange={(e) => setOtpEmail(e.target.value)}
                                            className="w-full rounded-xl ltj-input-glass px-4 py-2.5 text-sm"
                                            required
                                        />
                                        {errors.email && <p className="text-xs text-rose-300 mt-1">{errors.email}</p>}
                                    </div>

                                    {!otpSentEmail && (
                                        <GlassButton
                                            type="submit"
                                            variant="primary"
                                            size="lg"
                                            disabled={sendingOtp}
                                            className="w-full"
                                        >
                                            {sendingOtp ? 'Sending code...' : 'Send Code'}
                                        </GlassButton>
                                    )}
                                </form>

                                {otpSentEmail && (
                                    <form onSubmit={verifyOtp} className="space-y-4 pt-3 border-t border-white/10">
                                        <div className="text-xs text-[#B4ADA2]">
                                            Enter the 6-digit code sent to{' '}
                                            <span className="font-mono text-[#F5EFE6]">{otpEmail}</span>
                                        </div>

                                        <div className="grid grid-cols-6 gap-2">
                                            {otpDigits.map((digit, idx) => (
                                                <input
                                                    key={idx}
                                                    ref={(el) => {
                                                        digitRefs.current[idx] = el;
                                                    }}
                                                    type="text"
                                                    inputMode="numeric"
                                                    maxLength={6}
                                                    value={digit}
                                                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                                                    onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                                                    className={`h-12 rounded-xl text-center font-mono text-lg font-bold transition focus:outline-none border ${
                                                        digit
                                                            ? 'bg-gradient-to-b from-[#E7C888]/30 to-[#A87E37]/20 border-[#E7C888] text-[#F4DCA7]'
                                                            : 'ltj-input-glass border-white/15 text-[#F5EFE6]'
                                                    }`}
                                                    aria-label={`Verification digit ${idx + 1}`}
                                                />
                                            ))}
                                        </div>

                                        {errors.code && <p className="text-xs text-rose-300">{errors.code}</p>}

                                        <GlassButton
                                            type="submit"
                                            variant="primary"
                                            size="lg"
                                            disabled={verifyingOtp || otpDigits.join('').length !== 6}
                                            className="w-full"
                                        >
                                            {verifyingOtp ? 'Verifying...' : 'Verify & Sign In'}
                                        </GlassButton>

                                        <div className="flex items-center justify-between text-[11px] text-[#B4ADA2]">
                                            <button
                                                type="button"
                                                disabled={cooldown > 0 || sendingOtp}
                                                onClick={requestOtp}
                                                className="text-[#E7C888] disabled:opacity-50 cursor-pointer hover:underline"
                                            >
                                                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
                                            </button>

                                            {demoOtpPreview && (
                                                <button
                                                    type="button"
                                                    onClick={fillDemoOtp}
                                                    className="font-mono text-[#E7C888] hover:underline cursor-pointer"
                                                >
                                                    Demo code: {demoOtpPreview} (Fill)
                                                </button>
                                            )}
                                        </div>
                                    </form>
                                )}
                            </div>
                        ) : (
                            <form onSubmit={submitPassword} className="space-y-4">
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
                        )}

                        <div className="pt-5 border-t border-white/10 text-center text-xs text-[#B4ADA2] space-y-2">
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
