<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Modules\Commerce\Models\CartItem;
use App\Modules\Commerce\Models\Coupon;
use App\Modules\Commerce\Models\Order;
use App\Modules\Commerce\Models\OrderItem;
use App\Modules\Commerce\Services\CartPricingService;
use App\Modules\Humanity\Models\HumanityImpact;
use App\Modules\IdentityCRM\Models\UserAddress;
use App\Modules\LoyaltyPoints\Models\WalletTransaction;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function __construct(public CartPricingService $pricing) {}

    public function show(Request $request): Response|RedirectResponse
    {
        $user = $request->user();
        $items = CartItem::where('user_id', $user->id)
            ->with('product.category.parent')
            ->get();

        if ($items->isEmpty()) {
            return redirect()->route('cart.index')->with('error', 'Your bag is empty.');
        }

        $sessionCouponId = $request->session()->get('ltj_cart_coupon_id');
        $sessionCoupon = $sessionCouponId ? Coupon::find($sessionCouponId) : null;
        $summary = $this->pricing->calculate($items, $user, $sessionCoupon);

        $addresses = $user->addresses()
            ->orderByDesc('is_default')
            ->latest()
            ->get();

        return Inertia::render('Checkout', [
            'items' => $items,
            'subtotal' => $summary['subtotal'],
            'pricing' => [
                'subtotal' => $summary['subtotal'],
                'discount_amount' => $summary['discount_amount'],
                'delivery_fee' => $summary['delivery_fee'],
                'free_delivery_reason' => $summary['free_delivery_reason'],
                'applied_coupon' => $summary['applied_coupon'],
                'total_after_coupon' => $summary['total_after_coupon'],
            ],
            'addresses' => $addresses,
            'maxPointsRedeemable' => min(
                (int) ($user->points_balance ?? 0),
                (int) floor($summary['total_after_coupon'] * 100)
            ),
            'availableCredit' => (float) $user->anniversary_credit_balance,
        ]);
    }

    public function process(Request $request): RedirectResponse
    {
        $user = $request->user();

        $data = $request->validate([
            'points_to_redeem' => ['nullable', 'integer', 'min:0'],
            'use_anniversary_credit' => ['nullable', 'boolean'],
            'delivery_mode' => ['nullable', 'in:standard,express_24h,outlet_collection,my_fashion_day'],
            'preferred_delivery_date' => ['nullable', 'date', 'after_or_equal:today'],
            'address_id' => ['nullable', 'integer', 'exists:user_addresses,id'],
        ]);

        $items = CartItem::where('user_id', $user->id)
            ->with(['product.category.parent', 'bargainOffer'])
            ->get();

        if ($items->isEmpty()) {
            return redirect()->route('cart.index')->with('error', 'Your bag is empty.');
        }

        $addressSnapshot = null;
        if (! empty($data['address_id'])) {
            $address = UserAddress::findOrFail($data['address_id']);
            abort_unless($address->user_id === $user->id, 403);
            $addressSnapshot = $address->only([
                'label',
                'recipient_name',
                'phone',
                'address_line_1',
                'address_line_2',
                'city',
                'postal_code',
                'country',
            ]);
        } else {
            $defaultAddress = $user->addresses()->where('is_default', true)->first()
                ?? $user->addresses()->latest()->first();

            if ($defaultAddress) {
                $addressSnapshot = $defaultAddress->only([
                    'label',
                    'recipient_name',
                    'phone',
                    'address_line_1',
                    'address_line_2',
                    'city',
                    'postal_code',
                    'country',
                ]);
            }
        }

        $deliveryMode = $data['delivery_mode'] ?? 'standard';
        $sessionCouponId = $request->session()->get('ltj_cart_coupon_id');
        $sessionCoupon = $sessionCouponId ? Coupon::find($sessionCouponId) : null;

        $order = DB::transaction(function () use ($user, $items, $data, $request, $deliveryMode, $sessionCoupon, $addressSnapshot): Order {
            $hasBargainItem = false;
            foreach ($items as $item) {
                if ($item->bargain_offer_id !== null) {
                    $offer = $item->bargainOffer;
                    if (! $offer || ! $offer->isRedeemable()) {
                        abort(422, 'A bargain offer in your bag is no longer valid or has already been redeemed.');
                    }
                    $hasBargainItem = true;
                }
            }

            $summary = $this->pricing->calculate($items, $user, $sessionCoupon, $deliveryMode);
            $subtotal = $summary['subtotal'];
            $discountAmount = $summary['discount_amount'];
            $deliveryFee = $summary['delivery_fee'];
            $appliedCoupon = $summary['applied_coupon'];
            $netBeforeWallet = $summary['total_after_coupon'];

            // Closed-loop points rule: 100 LTJ Points = $1 USD
            $pointsRequested = (int) ($data['points_to_redeem'] ?? 0);
            $maxPoints = min((int) ($user->points_balance ?? 0), (int) floor($netBeforeWallet * 100));
            $pointsRedeemed = max(0, min($pointsRequested, $maxPoints));
            $pointsDiscount = round($pointsRedeemed / 100, 2);

            $remainingAfterPoints = max(0.0, round($netBeforeWallet - $pointsDiscount, 2));

            $creditUsed = 0.00;
            if (! empty($data['use_anniversary_credit']) && (float) $user->anniversary_credit_balance > 0) {
                $creditUsed = min((float) $user->anniversary_credit_balance, $remainingAfterPoints);
            }

            $total = max(0.0, round($remainingAfterPoints - $creditUsed, 2));
            $contributionCode = 'LTJ-HUM-'.strtoupper(Str::random(6));
            $orderNumber = 'LTJ-ORD-'.now()->format('Ymd').'-'.strtoupper(Str::random(4));

            $order = Order::create([
                'order_number' => $orderNumber,
                'user_id' => $user->id,
                'order_type' => $hasBargainItem ? 'bargain' : 'standard',
                'subtotal' => $subtotal,
                'discount_amount' => $discountAmount,
                'delivery_fee' => $deliveryFee,
                'points_redeemed' => $pointsRedeemed,
                'total_amount' => $total,
                'payment_status' => 'paid',
                'fulfillment_status' => 'processing',
                'humanity_contribution_id' => $contributionCode,
                'coupon_id' => $appliedCoupon?->id,
                'delivery_mode' => $deliveryMode,
                'preferred_delivery_date' => $data['preferred_delivery_date'] ?? null,
                'shipping_address_snapshot' => $addressSnapshot,
            ]);

            if ($appliedCoupon) {
                $appliedCoupon->increment('uses_count');
                $user->clippedCoupons()->syncWithoutDetaching([
                    $appliedCoupon->id => [
                        'clipped_at' => now(),
                        'redeemed_at' => now(),
                    ],
                ]);
            }

            foreach ($items as $item) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item->product_id,
                    'sku' => $item->product?->sku ?? 'UNKNOWN',
                    'product_name' => $item->product?->name ?? 'LTJ Item',
                    'tier' => $item->product?->tier ?? 'fast',
                    'quantity' => $item->quantity,
                    'unit_price' => $item->unit_price,
                    'line_total' => round((float) $item->unit_price * $item->quantity, 2),
                    'customization_snapshot' => $item->customization_snapshot,
                ]);

                if ($item->bargainOffer) {
                    $item->bargainOffer->update(['redeemed_at' => now()]);
                }
            }

            if ($pointsRedeemed > 0) {
                $user->decrement('points_balance', $pointsRedeemed);
                WalletTransaction::create([
                    'user_id' => $user->id,
                    'wallet_type' => 'ltj_points',
                    'type' => 'debit',
                    'amount' => $pointsRedeemed,
                    'reason' => "Order {$orderNumber} Redemption",
                    'reference_type' => Order::class,
                    'reference_id' => $order->id,
                ]);
            }

            if ($creditUsed > 0) {
                $user->decrement('anniversary_credit_balance', $creditUsed);
                WalletTransaction::create([
                    'user_id' => $user->id,
                    'wallet_type' => 'ltj_365_credit',
                    'type' => 'debit',
                    'amount' => $creditUsed,
                    'reason' => "Order {$orderNumber} LTJ 365 Credit",
                    'reference_type' => Order::class,
                    'reference_id' => $order->id,
                ]);
            }

            // Strategic plan §6: Auto-register Buy One, Give One humanitarian impact
            HumanityImpact::create([
                'contribution_code' => $contributionCode,
                'order_id' => $order->id,
                'user_id' => $user->id,
                'donated_item_category' => 'Essential Clothing Set',
                'territory' => 'Kenya',
                'partner_name' => 'Global Warmth Collective',
                'status' => 'allocated',
            ]);

            // Strategic plan §8.1: First qualifying purchase -> 200 LTJ Points
            $hasFirstPurchaseBonus = WalletTransaction::where('user_id', $user->id)
                ->where('reason', 'First qualifying purchase')
                ->exists();
            if (! $hasFirstPurchaseBonus) {
                $user->increment('points_balance', 200);
                WalletTransaction::create([
                    'user_id' => $user->id,
                    'wallet_type' => 'ltj_points',
                    'type' => 'credit',
                    'amount' => 200,
                    'reason' => 'First qualifying purchase',
                    'reference_type' => Order::class,
                    'reference_id' => $order->id,
                ]);
            }

            CartItem::where('user_id', $user->id)->delete();

            AuditLog::create([
                'user_id' => $user->id,
                'action' => 'order.placed',
                'auditable_type' => Order::class,
                'auditable_id' => $order->id,
                'meta' => [
                    'order_number' => $orderNumber,
                    'total' => $total,
                    'discount_amount' => $discountAmount,
                    'delivery_fee' => $deliveryFee,
                    'coupon_code' => $appliedCoupon?->code,
                    'humanity_contribution_id' => $contributionCode,
                ],
                'ip_address' => $request->ip(),
            ]);

            return $order;
        });

        $request->session()->forget('ltj_cart_coupon_id');

        return redirect()->route('dashboard')
            ->with('success', "Order {$order->order_number} placed! Humanity Impact ID: {$order->humanity_contribution_id}");
    }
}
