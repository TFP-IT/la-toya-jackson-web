<?php

namespace App\Services\Auth;

use App\Models\AuthOtp;
use App\Notifications\OtpCodeNotification;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;

class CustomerOtpService
{
    public const EXPIRY_MINUTES = 10;

    public const MAX_ATTEMPTS = 5;

    /**
     * Generate a 6-digit OTP, store its hash, and notify the email address.
     *
     * @return array{email: string, expires_in_minutes: int, demo_otp_preview: ?string}
     */
    public function send(string $rawEmail): array
    {
        $email = strtolower(trim($rawEmail));
        $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        AuthOtp::where('email', $email)->delete();

        AuthOtp::create([
            'email' => $email,
            'code_hash' => Hash::make($code),
            'expires_at' => now()->addMinutes(self::EXPIRY_MINUTES),
            'attempts' => 0,
        ]);

        Notification::route('mail', $email)->notify(new OtpCodeNotification($code, self::EXPIRY_MINUTES));

        $preview = (app()->environment('local') && config('mail.default') === 'log')
            ? $code
            : null;

        return [
            'email' => $email,
            'expires_in_minutes' => self::EXPIRY_MINUTES,
            'demo_otp_preview' => $preview,
        ];
    }

    /**
     * Verify a 6-digit OTP for the given email.
     *
     * @return array{valid: bool, error: ?string, reason: ?string}
     */
    public function verify(string $rawEmail, string $code): array
    {
        $email = strtolower(trim($rawEmail));
        $otp = AuthOtp::where('email', $email)
            ->where('expires_at', '>', now())
            ->latest()
            ->first();

        if (! $otp) {
            return [
                'valid' => false,
                'error' => 'That verification code has expired or was not found. Request a new code.',
                'reason' => 'expired',
            ];
        }

        if ($otp->attempts >= self::MAX_ATTEMPTS) {
            $otp->delete();

            return [
                'valid' => false,
                'error' => 'Too many invalid attempts. Please request a fresh verification code.',
                'reason' => 'max_attempts',
            ];
        }

        if (! Hash::check($code, $otp->code_hash)) {
            $otp->increment('attempts');

            return [
                'valid' => false,
                'error' => 'Invalid 6-digit code. Please double-check and try again.',
                'reason' => 'invalid',
            ];
        }

        AuthOtp::where('email', $email)->delete();

        return [
            'valid' => true,
            'error' => null,
            'reason' => null,
        ];
    }
}
