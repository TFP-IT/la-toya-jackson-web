<?php

namespace App\Modules\Commerce\Services;

use App\Models\User;
use App\Modules\Commerce\Models\CartItem;
use App\Modules\Commerce\Models\Coupon;
use App\Support\LoyaltyTierResolver;
use Illuminate\Support\Collection;

class CartPricingService
{
    public const STANDARD_DELIVERY_FEE = 6.00;

    public const FREE_DELIVERY_THRESHOLD = 60.00;

    /**
     * Validate a coupon against the current cart and user.
     *
     * @param  Collection<int, CartItem>  $items
     */
    public function validateCoupon(Coupon $coupon, Collection $items, ?User $user = null): ?string
    {
        if (! $coupon->isCurrentlyValid()) {
            return 'This coupon has expired or reached its redemption limit.';
        }

        $subtotal = round($items->sum(fn (CartItem $item): float => (float) $item->unit_price * $item->quantity), 2);

        if ($coupon->min_order_amount !== null && $subtotal < (float) $coupon->min_order_amount) {
            return sprintf('Requires a minimum order of $%.2f.', (float) $coupon->min_order_amount);
        }

        if ($coupon->first_order_only) {
            if (! $user) {
                return 'Sign in to verify first-order eligibility for this coupon.';
            }

            if ($user->orders()->where('payment_status', 'paid')->exists()) {
                return 'This welcome offer applies to your first completed order only.';
            }
        }

        if ($user !== null) {
            $alreadyRedeemed = $coupon->users()
                ->where('users.id', $user->id)
                ->whereNotNull('coupon_user.redeemed_at')
                ->exists();

            if ($alreadyRedeemed) {
                return 'You have already redeemed this coupon.';
            }
        }

        if ($coupon->category_slug !== null && $this->eligibleSubtotalForCategory($items, $coupon->category_slug) <= 0) {
            return 'No items in your bag match this offer category.';
        }

        return null;
    }

    /**
     * Compute subtotal, coupon discount, delivery fee, and net payable before loyalty points/credits.
     *
     * @param  Collection<int, CartItem>  $items
     * @return array{
     *   subtotal: float,
     *   discount_amount: float,
     *   delivery_fee: float,
     *   free_delivery_reason: ?string,
     *   applied_coupon: ?Coupon,
     *   coupon_error: ?string,
     *   total_after_coupon: float
     * }
     */
    public function calculate(
        Collection $items,
        ?User $user = null,
        ?Coupon $coupon = null,
        string $deliveryMode = 'standard',
    ): array {
        $subtotal = round($items->sum(fn (CartItem $item): float => (float) $item->unit_price * $item->quantity), 2);

        $discountAmount = 0.00;
        $appliedCoupon = null;
        $couponError = null;
        $freeDeliveryByCoupon = false;

        if ($coupon !== null && $items->isNotEmpty()) {
            $couponError = $this->validateCoupon($coupon, $items, $user);

            if ($couponError === null) {
                $appliedCoupon = $coupon;

                if ($coupon->discount_type === 'free_delivery') {
                    $freeDeliveryByCoupon = true;
                } elseif ($coupon->discount_type === 'percent') {
                    $eligibleBase = $coupon->category_slug !== null
                        ? $this->eligibleSubtotalForCategory($items, $coupon->category_slug)
                        : $subtotal;

                    $pct = min(100.0, max(0.0, (float) $coupon->discount_value));
                    $discountAmount = round($eligibleBase * ($pct / 100), 2);
                } elseif ($coupon->discount_type === 'flat') {
                    $eligibleBase = $coupon->category_slug !== null
                        ? $this->eligibleSubtotalForCategory($items, $coupon->category_slug)
                        : $subtotal;

                    $discountAmount = round(min($eligibleBase, max(0.0, (float) $coupon->discount_value)), 2);
                }
            }
        }

        $afterDiscount = max(0.00, round($subtotal - $discountAmount, 2));

        $freeDeliveryReason = null;
        $deliveryFee = self::STANDARD_DELIVERY_FEE;

        if ($items->isEmpty()) {
            $deliveryFee = 0.00;
        } elseif ($deliveryMode === 'outlet_collection') {
            $deliveryFee = 0.00;
            $freeDeliveryReason = 'Free Outlet Collection';
        } elseif ($user !== null && LoyaltyTierResolver::hasFreeDelivery($user)) {
            $deliveryFee = 0.00;
            $freeDeliveryReason = LoyaltyTierResolver::resolveForUser($user)['current']['name'].' Tier Free Delivery';
        } elseif ($freeDeliveryByCoupon) {
            $deliveryFee = 0.00;
            $freeDeliveryReason = 'Free Delivery Coupon Applied';
        } elseif ($afterDiscount >= self::FREE_DELIVERY_THRESHOLD) {
            $deliveryFee = 0.00;
            $freeDeliveryReason = 'Free Delivery on Orders $60+';
        }

        return [
            'subtotal' => $subtotal,
            'discount_amount' => $discountAmount,
            'delivery_fee' => $deliveryFee,
            'free_delivery_reason' => $freeDeliveryReason,
            'applied_coupon' => $appliedCoupon,
            'coupon_error' => $couponError,
            'total_after_coupon' => round($afterDiscount + $deliveryFee, 2),
        ];
    }

    /**
     * @param  Collection<int, CartItem>  $items
     */
    private function eligibleSubtotalForCategory(Collection $items, string $categorySlug): float
    {
        $needle = strtolower(trim($categorySlug));
        $sum = 0.0;

        foreach ($items as $item) {
            $product = $item->product;
            if (! $product) {
                continue;
            }

            $catSlug = strtolower((string) ($product->category?->slug ?? ''));
            $parentSlug = strtolower((string) ($product->category?->parent?->slug ?? ''));
            $catName = strtolower((string) ($product->category?->name ?? ''));
            $tier = strtolower((string) $product->tier);

            $matches = $catSlug === $needle
                || $parentSlug === $needle
                || str_contains($catSlug, $needle)
                || str_contains($catName, $needle)
                || $tier === $needle;

            if ($matches) {
                $sum += (float) $item->unit_price * $item->quantity;
            }
        }

        return round($sum, 2);
    }
}
