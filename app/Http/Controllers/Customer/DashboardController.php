<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Modules\Commerce\Models\Product;
use App\Modules\CommercialEngines\Models\BargainOffer;
use App\Modules\CommercialEngines\Services\BargainPricingService;
use App\Modules\Exchange\Models\ExchangeListing;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(public BargainPricingService $pricing) {}

    public function index(Request $request): Response
    {
        $user = $request->user();

        $transactions = $user->walletTransactions()
            ->latest()
            ->take(10)
            ->get();

        $humanityImpacts = $user->humanityImpacts()
            ->latest()
            ->get();

        $designs = $user->communityDesigns()
            ->with('baseProduct:id,name,sku,tier')
            ->latest()
            ->get();

        $exchangeRequests = ExchangeListing::with([
            'product:id,sku,name,base_price',
            'targetProduct:id,sku,name,base_price',
            'offeredProduct:id,sku,name,base_price',
            'order:id,order_number',
            'settlementOrder:id,order_number,fulfillment_status',
        ])
            ->where('seller_id', $user->id)
            ->latest()
            ->take(15)
            ->get();

        $lockedOrderItemIds = ExchangeListing::where('seller_id', $user->id)
            ->whereNotNull('order_item_id')
            ->whereIn('status', [
                ExchangeListing::STATUS_ACTIVE,
                ExchangeListing::STATUS_PENDING_REVIEW,
                ExchangeListing::STATUS_APPROVED,
                ExchangeListing::STATUS_IN_ESCROW,
                ExchangeListing::STATUS_COMPLETED,
            ])
            ->pluck('order_item_id')
            ->flip();

        $orders = $user->orders()
            ->with(['items.product:id,sku,name,base_price,is_exchangeable,exchange_credit_pct'])
            ->latest()
            ->take(10)
            ->get()
            ->map(function ($order) use ($lockedOrderItemIds): array {
                $isOrderEligible = $order->payment_status === 'paid'
                    && ! in_array($order->fulfillment_status, ['cancelled', 'escrow_hold'], true);

                return [
                    ...$order->toArray(),
                    'items' => $order->items->map(function ($item) use ($isOrderEligible, $lockedOrderItemIds): array {
                        $hasExchange = $lockedOrderItemIds->has($item->id);
                        $productEligible = (bool) $item->product?->is_exchangeable;

                        return [
                            ...$item->toArray(),
                            'has_exchange_request' => $hasExchange,
                            'can_exchange' => $isOrderEligible && $productEligible && ! $hasExchange,
                        ];
                    })->values(),
                ];
            });

        $exchangeableProducts = Product::where('status', 'active')
            ->where('is_exchangeable', true)
            ->where('stock_qty', '>', 0)
            ->orderBy('name')
            ->get(['id', 'sku', 'name', 'base_price']);

        $bargainOffers = BargainOffer::with('product:id,sku,name,base_price,min_bargain_price,tier')
            ->where('user_id', $user->id)
            ->latest()
            ->take(15)
            ->get()
            ->map(fn (BargainOffer $offer): array => [
                'id' => $offer->id,
                'product_id' => $offer->product_id,
                'status' => $offer->status,
                'offered_price' => (float) $offer->offered_price,
                'counter_price' => $offer->counter_price !== null ? (float) $offer->counter_price : null,
                'effective_price' => $offer->effectivePrice(),
                'attempts' => $offer->attempts,
                'rejection_reason' => $offer->rejection_reason,
                'redeemed_at' => $offer->redeemed_at?->toIso8601String(),
                'expires_at' => $offer->expires_at?->toIso8601String(),
                'is_expired' => $offer->isExpired(),
                'is_redeemable' => $offer->isRedeemable(),
                'floor_price' => $offer->product ? $this->pricing->maxDiscountFloor($offer->product) : null,
                'product' => $offer->product,
            ]);

        return Inertia::render('Dashboard', [
            'transactions' => $transactions,
            'humanityImpacts' => $humanityImpacts,
            'designs' => $designs,
            'orders' => $orders,
            'bargainOffers' => $bargainOffers,
            'exchangeRequests' => $exchangeRequests,
            'exchangeableProducts' => $exchangeableProducts,
        ]);
    }
}
