<?php

namespace App\Http\Middleware;

use App\Modules\Commerce\Models\CartItem;
use App\Support\LoyaltyTierResolver;
use App\Support\SeoMetaBuilder;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user() ? [
                    'id' => $request->user()->id,
                    'name' => $request->user()->name,
                    'email' => $request->user()->email,
                    'role' => $request->user()->role,
                    'membership_tier' => $request->user()->membership_tier,
                    'points_balance' => $request->user()->points_balance,
                    'anniversary_credit_balance' => (float) $request->user()->anniversary_credit_balance,
                ] : null,
            ],
            'loyalty' => fn () => LoyaltyTierResolver::resolveForUser($request->user()),
            'wishlistProductIds' => fn () => $request->user()
                ? $request->user()->wishlists()->pluck('product_id')->all()
                : [],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'otp_sent_email' => fn () => $request->session()->get('otp_sent_email'),
                'demo_otp_preview' => fn () => $request->session()->get('demo_otp_preview'),
            ],
            'cartCount' => fn () => $request->user()
                ? CartItem::where('user_id', $request->user()->id)->sum('quantity')
                : CartItem::where('session_id', $request->session()->getId())->sum('quantity'),
            'activeCouponId' => fn () => $request->session()->get('ltj_cart_coupon_id'),
            'currency' => function () use ($request) {
                $code = $request->session()->get('ltj_currency', config('ltj_commerce.default_currency', 'USD'));
                $currencies = config('ltj_commerce.currencies', []);
                $info = $currencies[$code] ?? ['symbol' => '$', 'rate' => 1.00, 'label' => 'US Dollar'];

                return [
                    'code' => $code,
                    'symbol' => $info['symbol'],
                    'rate' => (float) $info['rate'],
                    'available' => array_keys($currencies),
                ];
            },
            'seo' => fn () => app(SeoMetaBuilder::class)->forRequest($request),
        ];
    }
}
