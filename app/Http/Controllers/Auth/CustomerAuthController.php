<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Modules\Commerce\Models\CartItem;
use App\Services\Auth\CustomerOtpService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CustomerAuthController extends Controller
{
    public function __construct(
        private readonly CustomerOtpService $otpService,
    ) {}

    public function showLogin(): Response
    {
        return Inertia::render('Auth/Login');
    }

    public function showRegister(): Response
    {
        return Inertia::render('Auth/Register');
    }

    public function register(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'country' => ['nullable', 'string', 'max:100'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $guestSessionId = $request->session()->getId();

        $user = User::create([
            'name' => $data['name'],
            'email' => strtolower(trim($data['email'])),
            'country' => $data['country'] ?? null,
            'password' => Hash::make($data['password']),
            'role' => 'customer',
            'membership_tier' => 'citizen',
            'points_balance' => 0,
            'anniversary_credit_balance' => 0,
        ]);

        $user->assignRole('customer');
        $this->mergeGuestCart($guestSessionId, $user->id);

        Auth::login($user);
        $request->session()->regenerate();

        return redirect()->route('profile.edit')->with('success', 'Welcome to The Fashion Democracy! Complete your profile to earn 100 LTJ Points.');
    }

    public function login(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $guestSessionId = $request->session()->getId();

        if (! Auth::attempt($credentials, $request->boolean('remember'))) {
            return back()->withErrors([
                'email' => 'The provided credentials do not match our records.',
            ])->onlyInput('email');
        }

        if (! $request->user()->isActive()) {
            Auth::logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return back()->withErrors([
                'email' => 'Your account has been deactivated.',
            ])->onlyInput('email');
        }

        $this->mergeGuestCart($guestSessionId, $request->user()->id);
        $request->session()->regenerate();

        return redirect()->intended(route('dashboard'));
    }

    public function sendOtp(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email', 'max:255'],
        ]);

        $result = $this->otpService->send($data['email']);

        $redirect = back()
            ->with('otp_sent_email', $result['email'])
            ->with('success', "We emailed a 6-digit verification code to {$result['email']}.");

        if ($result['demo_otp_preview'] !== null) {
            $redirect->with('demo_otp_preview', $result['demo_otp_preview']);
        }

        return $redirect;
    }

    public function verifyOtp(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'code' => ['required', 'digits:6'],
        ]);

        $email = strtolower(trim($data['email']));
        $verification = $this->otpService->verify($email, $data['code']);

        if (! $verification['valid']) {
            $redirect = back()->withErrors(['code' => $verification['error']]);

            if ($verification['reason'] !== 'max_attempts') {
                $redirect->with('otp_sent_email', $email);
            }

            return $redirect;
        }

        $guestSessionId = $request->session()->getId();

        $user = User::where('email', $email)->first();
        if (! $user) {
            $namePart = ucwords(str_replace(['.', '_', '-'], ' ', strstr($email, '@', true) ?: 'LTJ Member'));
            $user = User::create([
                'name' => $namePart,
                'email' => $email,
                'password' => Hash::make(Str::random(32)),
                'role' => 'customer',
                'status' => 'active',
                'membership_tier' => 'citizen',
                'points_balance' => 0,
                'anniversary_credit_balance' => 0,
                'email_verified_at' => now(),
            ]);
            $user->assignRole('customer');
        }

        if (! $user->isActive()) {
            return back()->withErrors([
                'email' => 'Your account has been deactivated.',
            ]);
        }

        $this->mergeGuestCart($guestSessionId, $user->id);

        Auth::login($user, true);
        $request->session()->regenerate();

        return redirect()->intended(route('dashboard'))
            ->with('success', 'Signed in via verification code.');
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('home');
    }

    private function mergeGuestCart(string $guestSessionId, int $userId): void
    {
        $guestItems = CartItem::whereNull('user_id')
            ->where('session_id', $guestSessionId)
            ->get();

        foreach ($guestItems as $guestItem) {
            $existing = CartItem::where('user_id', $userId)
                ->where('product_id', $guestItem->product_id)
                ->whereNull('bargain_offer_id')
                ->get()
                ->first(fn (CartItem $item): bool => ($item->customization_snapshot ?: null) == ($guestItem->customization_snapshot ?: null));

            if ($existing) {
                $existing->update([
                    'quantity' => min(20, $existing->quantity + $guestItem->quantity),
                ]);
                $guestItem->delete();
            } else {
                $guestItem->update([
                    'user_id' => $userId,
                    'session_id' => null,
                ]);
            }
        }
    }
}
