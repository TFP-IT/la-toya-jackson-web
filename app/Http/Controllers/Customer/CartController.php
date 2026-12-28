<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Modules\Commerce\Models\CartItem;
use App\Modules\Commerce\Models\Coupon;
use App\Modules\Commerce\Models\Product;
use App\Modules\Commerce\Models\ProductVariant;
use App\Modules\Commerce\Services\CartPricingService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CartController extends Controller
{
    public function __construct(public CartPricingService $pricing) {}

    public function index(Request $request): Response
    {
        $items = $this->cartQuery($request)
            ->with([
                'product' => fn ($q) => $q->with('category.parent')->select(['id', 'category_id', 'sku', 'name', 'slug', 'tier', 'base_price', 'image_url', 'thumbnail_path', 'stock_qty', 'is_customizable']),
                'bargainOffer:id,status,offered_price,counter_price,redeemed_at,expires_at',
            ])
            ->get();

        $sessionCouponId = $request->session()->get('ltj_cart_coupon_id');
        $sessionCoupon = $sessionCouponId ? Coupon::find($sessionCouponId) : null;

        $summary = $this->pricing->calculate($items, $request->user(), $sessionCoupon);

        if ($sessionCoupon && $summary['applied_coupon'] === null && $items->isNotEmpty()) {
            $request->session()->forget('ltj_cart_coupon_id');
        }

        $availableCoupons = Coupon::query()
            ->where('is_active', true)
            ->orderBy('id')
            ->get()
            ->filter(fn (Coupon $coupon): bool => $coupon->isCurrentlyValid())
            ->values();

        return Inertia::render('Cart', [
            'items' => $items,
            'subtotal' => $summary['subtotal'],
            'pricing' => [
                'subtotal' => $summary['subtotal'],
                'discount_amount' => $summary['discount_amount'],
                'delivery_fee' => $summary['delivery_fee'],
                'free_delivery_reason' => $summary['free_delivery_reason'],
                'applied_coupon' => $summary['applied_coupon'],
                'coupon_error' => $summary['coupon_error'],
                'estimated_total' => $summary['total_after_coupon'],
            ],
            'availableCoupons' => $availableCoupons,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'quantity' => ['nullable', 'integer', 'min:1', 'max:20'],
            'variant_id' => ['nullable', 'integer', 'exists:product_variants,id'],
            'personalization_text' => ['nullable', 'string', 'max:60'],
            'customization_snapshot' => ['nullable', 'array'],
            'buy_now' => ['nullable', 'boolean'],
        ]);

        $product = Product::where('status', 'active')->findOrFail($data['product_id']);
        $qty = $data['quantity'] ?? 1;

        $variant = null;
        if (! empty($data['variant_id'])) {
            $variant = ProductVariant::with(['size:id,name', 'color:id,name,hex_code'])
                ->where('product_id', $product->id)
                ->findOrFail($data['variant_id']);
        }

        $snapshot = $data['customization_snapshot'] ?? [];
        if ($variant) {
            $snapshot['variant_id'] = $variant->id;
            $snapshot['variant_sku'] = $variant->sku;
            if ($variant->size) {
                $snapshot['size'] = $variant->size->name;
            }
            if ($variant->color) {
                $snapshot['color'] = $variant->color->name;
                $snapshot['color_hex'] = $variant->color->hex_code;
            }
        }

        $monogram = trim((string) ($data['personalization_text'] ?? ''));
        if ($monogram !== '') {
            $snapshot['monogram'] = $monogram;
        }

        $normalizedSnapshot = count($snapshot) > 0 ? $snapshot : null;
        $unitPrice = round(max(0.0, $product->final_price + (float) ($variant?->price_adjustment ?? 0)), 2);

        $existing = $this->cartQuery($request)
            ->where('product_id', $product->id)
            ->whereNull('bargain_offer_id')
            ->get()
            ->first(fn (CartItem $item): bool => ($item->customization_snapshot ?: null) == $normalizedSnapshot);

        if ($existing) {
            $existing->update([
                'quantity' => min(20, $existing->quantity + $qty),
                'unit_price' => $unitPrice,
            ]);
        } else {
            CartItem::create([
                'user_id' => $request->user()?->id,
                'session_id' => $request->user() ? null : $request->session()->getId(),
                'product_id' => $product->id,
                'quantity' => $qty,
                'unit_price' => $unitPrice,
                'customization_snapshot' => $normalizedSnapshot,
            ]);
        }

        if ($request->boolean('buy_now')) {
            return redirect()->route('checkout.show');
        }

        return back()->with('success', "{$product->name} added to your bag.");
    }

    public function update(Request $request, CartItem $cartItem): RedirectResponse
    {
        $this->authorizeItem($request, $cartItem);

        $data = $request->validate([
            'quantity' => ['required', 'integer', 'min:1', 'max:20'],
        ]);

        if ($cartItem->bargain_offer_id !== null && (int) $data['quantity'] !== 1) {
            abort(422, 'Negotiated bargain items are limited to quantity 1.');
        }

        $cartItem->update(['quantity' => $data['quantity']]);

        return back()->with('success', 'Bag updated.');
    }

    public function destroy(Request $request, CartItem $cartItem): RedirectResponse
    {
        $this->authorizeItem($request, $cartItem);
        $cartItem->delete();

        return back()->with('success', 'Item removed from bag.');
    }

    private function cartQuery(Request $request)
    {
        if ($request->user()) {
            return CartItem::where('user_id', $request->user()->id);
        }

        return CartItem::where('session_id', $request->session()->getId());
    }

    private function authorizeItem(Request $request, CartItem $item): void
    {
        $allowed = $request->user()
            ? $item->user_id === $request->user()->id
            : $item->session_id === $request->session()->getId();

        abort_unless($allowed, 403);
    }
}
