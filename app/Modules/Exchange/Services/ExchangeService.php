<?php

namespace App\Modules\Exchange\Services;

use App\Models\AuditLog;
use App\Models\User;
use App\Modules\Commerce\Models\Order;
use App\Modules\Commerce\Models\OrderItem;
use App\Modules\Commerce\Models\Product;
use App\Modules\Exchange\Models\ExchangeListing;
use App\Modules\LoyaltyPoints\Models\WalletTransaction;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ExchangeService
{
    /**
     * Condition multipliers applied to a product's exchange_credit_pct ceiling.
     *
     * @var array<string, float>
     */
    public const CONDITION_MULTIPLIERS = [
        'mint' => 1.00,
        'excellent' => 0.85,
        'good' => 0.70,
        'needs_repair' => 0.40,
    ];

    /**
     * Allowed reasons for post-purchase order item exchanges.
     *
     * @var list<string>
     */
    public const ORDER_EXCHANGE_REASONS = [
        'size_or_fit',
        'damaged_item',
        'style_upgrade',
        'color_preference',
    ];

    /**
     * Calculate the LTJ 365 Credit trade-in value for a product in a given condition.
     */
    public function calculateTradeInCredit(Product $product, string $conditionGrade = 'mint'): float
    {
        $creditPct = max(0, min(100, (int) ($product->exchange_credit_pct ?? 70)));
        $multiplier = self::CONDITION_MULTIPLIERS[$conditionGrade] ?? 0.70;

        return round((float) $product->base_price * ($creditPct / 100) * $multiplier, 2);
    }

    /**
     * Calculate price difference and credit amount against a replacement product.
     *
     * @return array{price_difference: float, credit_amount: float}
     */
    public function calculateExchangeDifference(float $outgoingValue, Product $targetProduct, bool $issueCreditOnDowngrade = true): array
    {
        $net = round((float) $targetProduct->base_price - $outgoingValue, 2);

        return [
            'price_difference' => $net,
            'credit_amount' => ($issueCreditOnDowngrade && $net < 0) ? round(abs($net), 2) : 0.00,
        ];
    }

    /**
     * Calculate peer-to-peer swap difference when counterparty offers another product.
     */
    public function calculateSwapDifference(Product $listingProduct, Product $offeredProduct): float
    {
        return round((float) $listingProduct->base_price - (float) $offeredProduct->base_price, 2);
    }

    /**
     * Approve a pending exchange, trade-in, or order exchange request for settlement.
     */
    public function approve(ExchangeListing $listing, User $actor, ?string $adminNotes = null): ExchangeListing
    {
        abort_if(
            $listing->status !== ExchangeListing::STATUS_PENDING_REVIEW,
            422,
            'Only pending review requests can be approved.'
        );

        $listing->update([
            'status' => ExchangeListing::STATUS_APPROVED,
            'admin_notes' => $adminNotes ?: $listing->admin_notes,
        ]);

        AuditLog::record('exchange.approved', $listing, [
            'listing_type' => $listing->listing_type,
        ], $actor);

        return $listing->fresh();
    }

    /**
     * Reject an exchange request or cancel an uncompleted escrow/listing.
     */
    public function reject(ExchangeListing $listing, User $actor, ?string $adminNotes = null): ExchangeListing
    {
        abort_if(
            in_array($listing->status, [ExchangeListing::STATUS_COMPLETED, ExchangeListing::STATUS_CANCELLED], true),
            422,
            'Completed or cancelled listings cannot be rejected.'
        );

        return DB::transaction(function () use ($listing, $actor, $adminNotes): ExchangeListing {
            $locked = ExchangeListing::lockForUpdate()->findOrFail($listing->id);

            if ($locked->settlementOrder && $locked->settlementOrder->fulfillment_status === 'escrow_hold') {
                $locked->settlementOrder->update(['fulfillment_status' => 'cancelled']);
            }

            $locked->update([
                'status' => ExchangeListing::STATUS_REJECTED,
                'admin_notes' => $adminNotes ?: $locked->admin_notes,
            ]);

            AuditLog::record('exchange.rejected', $locked, [
                'listing_type' => $locked->listing_type,
                'reason' => $adminNotes,
            ], $actor);

            return $locked->fresh();
        });
    }

    /**
     * Complete and settle an exchange listing, issuing credit or creating a replacement order.
     */
    public function complete(ExchangeListing $listing, User $actor, ?string $adminNotes = null): ExchangeListing
    {
        return DB::transaction(function () use ($listing, $actor, $adminNotes): ExchangeListing {
            $locked = ExchangeListing::lockForUpdate()->findOrFail($listing->id);

            abort_if(
                $locked->status === ExchangeListing::STATUS_COMPLETED,
                422,
                'This exchange listing is already completed.'
            );
            abort_if(
                in_array($locked->status, [ExchangeListing::STATUS_REJECTED, ExchangeListing::STATUS_CANCELLED], true),
                422,
                'Rejected or cancelled exchange listings cannot be completed.'
            );

            if ($locked->settlement_order_id !== null && $locked->settlementOrder) {
                $locked->settlementOrder->update([
                    'fulfillment_status' => 'completed',
                ]);
            }

            $shouldDispatchReplacement = $locked->settlement_order_id === null
                && $locked->target_product_id !== null
                && in_array($locked->listing_type, ['order_exchange', 'trade_in'], true);

            if ($shouldDispatchReplacement) {
                $targetProduct = Product::lockForUpdate()->findOrFail($locked->target_product_id);
                abort_if(
                    $targetProduct->status !== 'active' || $targetProduct->stock_qty < 1,
                    422,
                    'The requested replacement product is currently inactive or out of stock.'
                );

                $targetProduct->decrement('stock_qty', 1);

                $chargeAmount = max(0.00, (float) $locked->price_difference);
                $replacementOrder = Order::create([
                    'order_number' => 'LTJ-EXC-'.now()->format('Ymd').'-'.strtoupper(Str::random(4)),
                    'user_id' => $locked->seller_id,
                    'order_type' => 'exchange',
                    'subtotal' => (float) $targetProduct->base_price,
                    'points_redeemed' => 0,
                    'total_amount' => $chargeAmount,
                    'payment_status' => 'paid',
                    'fulfillment_status' => 'processing',
                    'delivery_mode' => 'standard',
                ]);

                OrderItem::create([
                    'order_id' => $replacementOrder->id,
                    'product_id' => $targetProduct->id,
                    'sku' => $targetProduct->sku,
                    'product_name' => $targetProduct->name,
                    'tier' => $targetProduct->tier,
                    'quantity' => 1,
                    'unit_price' => (float) $targetProduct->base_price,
                    'line_total' => (float) $targetProduct->base_price,
                ]);

                $locked->settlement_order_id = $replacementOrder->id;
            }

            $creditAmount = round((float) $locked->credit_amount, 2);
            if ($creditAmount > 0 && in_array($locked->listing_type, ['trade_in', 'order_exchange'], true)) {
                $seller = User::lockForUpdate()->findOrFail($locked->seller_id);
                $seller->increment('anniversary_credit_balance', $creditAmount);

                WalletTransaction::create([
                    'user_id' => $seller->id,
                    'wallet_type' => 'ltj_365_credit',
                    'type' => 'credit',
                    'amount' => $creditAmount,
                    'reason' => "Exchange #{$locked->id} (".str_replace('_', ' ', $locked->listing_type).') Credit',
                    'reference_type' => ExchangeListing::class,
                    'reference_id' => $locked->id,
                ]);
            }

            $locked->status = ExchangeListing::STATUS_COMPLETED;
            $locked->settled_at = now();
            if ($adminNotes !== null && $adminNotes !== '') {
                $locked->admin_notes = $adminNotes;
            }
            $locked->save();

            AuditLog::record('exchange.completed', $locked, [
                'listing_type' => $locked->listing_type,
                'credit_amount' => $creditAmount,
                'price_difference' => (float) $locked->price_difference,
                'settlement_order_id' => $locked->settlement_order_id,
            ], $actor);

            return $locked->fresh();
        });
    }
}
