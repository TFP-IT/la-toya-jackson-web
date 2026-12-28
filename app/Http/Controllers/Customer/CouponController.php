<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Modules\Commerce\Models\CartItem;
use App\Modules\Commerce\Models\Coupon;
use App\Modules\Commerce\Services\CartPricingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class CouponController extends Controller
{
    public function __construct(public CartPricingService $pricing) {}

    public function clip(Request $request, Coupon $coupon): RedirectResponse
    {
        abort_unless($coupon->isCurrentlyValid(), 422, 'This coupon is no longer active.');

        $request->user()->clippedCoupons()->syncWithoutDetaching([
            $coupon->id => ['clipped_at' => now()],
        ]);

        return back()->with('success', "Coupon {$coupon->code} saved to your account.");
    }

    public function apply(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'coupon_id' => ['nullable', 'integer', 'exists:coupons,id'],
            'code' => ['nullable', 'string', 'max:40'],
        ]);

        $coupon = null;
        if (! empty($data['coupon_id'])) {
            $coupon = Coupon::find($data['coupon_id']);
        } elseif (! empty($data['code'])) {
            $coupon = Coupon::whereRaw('UPPER(code) = ?', [strtoupper(trim($data['code']))])->first();
        }

        if (! $coupon) {
            return back()->with('error', 'Coupon code not found.');
        }

        $items = $request->user()
            ? CartItem::where('user_id', $request->user()->id)->with('product.category.parent')->get()
            : CartItem::where('session_id', $request->session()->getId())->with('product.category.parent')->get();

        if ($items->isEmpty()) {
            if (! $coupon->isCurrentlyValid()) {
                return back()->with('error', 'This coupon has expired or reached its redemption limit.');
            }

            $request->session()->put('ltj_cart_coupon_id', $coupon->id);

            return back()->with('success', "Offer {$coupon->code} armed for your shopping bag.");
        }

        $error = $this->pricing->validateCoupon($coupon, $items, $request->user());
        if ($error !== null) {
            return back()->with('error', $error);
        }

        if ($request->user()) {
            $request->user()->clippedCoupons()->syncWithoutDetaching([
                $coupon->id => ['clipped_at' => now()],
            ]);
        }

        $request->session()->put('ltj_cart_coupon_id', $coupon->id);

        return back()->with('success', "Coupon {$coupon->code} applied.");
    }

    public function remove(Request $request): RedirectResponse
    {
        $request->session()->forget('ltj_cart_coupon_id');

        return back()->with('success', 'Coupon removed from bag.');
    }
}
