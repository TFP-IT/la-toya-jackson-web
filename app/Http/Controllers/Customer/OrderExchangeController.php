<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Modules\Commerce\Models\Order;
use App\Modules\Commerce\Models\OrderItem;
use App\Modules\Commerce\Models\Product;
use App\Modules\Exchange\Models\ExchangeListing;
use App\Modules\Exchange\Services\ExchangeService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class OrderExchangeController extends Controller
{
    public function __construct(public ExchangeService $exchangeService) {}

    public function store(Request $request, Order $order, OrderItem $orderItem): RedirectResponse
    {
        abort_unless($order->user_id === $request->user()->id, 403);
        abort_unless($orderItem->order_id === $order->id, 404);
        abort_if($order->payment_status !== 'paid', 422, 'Only paid orders are eligible for product exchange.');
        abort_if(
            in_array($order->fulfillment_status, ['cancelled', 'escrow_hold'], true),
            422,
            'This order is not eligible for post-purchase exchange.'
        );

        $originalProduct = $orderItem->product;
        abort_if(
            ! $originalProduct || ! $originalProduct->is_exchangeable,
            422,
            'This purchased product is not eligible for LTJ Exchange.'
        );

        $alreadyRequested = ExchangeListing::where('order_item_id', $orderItem->id)
            ->whereIn('status', [
                ExchangeListing::STATUS_ACTIVE,
                ExchangeListing::STATUS_PENDING_REVIEW,
                ExchangeListing::STATUS_APPROVED,
                ExchangeListing::STATUS_IN_ESCROW,
                ExchangeListing::STATUS_COMPLETED,
            ])
            ->exists();

        abort_if($alreadyRequested, 422, 'An exchange request has already been submitted for this order item.');

        $data = $request->validate([
            'target_product_id' => ['required', 'exists:products,id'],
            'condition_grade' => ['required', 'in:mint,excellent,good,needs_repair'],
            'exchange_reason' => ['required', 'in:size_or_fit,damaged_item,style_upgrade,color_preference'],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        $targetProduct = Product::where('status', 'active')->findOrFail($data['target_product_id']);
        abort_if(! $targetProduct->is_exchangeable, 422, 'The requested replacement product is not eligible for LTJ Exchange.');
        abort_if($targetProduct->stock_qty < 1, 422, 'The requested replacement product is currently out of stock.');

        $diff = $this->exchangeService->calculateExchangeDifference((float) $orderItem->unit_price, $targetProduct, true);

        $listing = ExchangeListing::create([
            'seller_id' => $request->user()->id,
            'product_id' => $originalProduct->id,
            'target_product_id' => $targetProduct->id,
            'order_id' => $order->id,
            'order_item_id' => $orderItem->id,
            'listing_type' => 'order_exchange',
            'asking_price' => (float) $orderItem->unit_price,
            'price_difference' => $diff['price_difference'],
            'credit_amount' => $diff['credit_amount'],
            'condition_grade' => $data['condition_grade'],
            'exchange_reason' => $data['exchange_reason'],
            'description' => $data['description'] ?? null,
            'status' => ExchangeListing::STATUS_PENDING_REVIEW,
        ]);

        AuditLog::record('exchange.order_requested', $listing, [
            'order_number' => $order->order_number,
            'order_item_id' => $orderItem->id,
            'target_product_id' => $targetProduct->id,
            'price_difference' => $diff['price_difference'],
            'credit_amount' => $diff['credit_amount'],
        ], $request->user(), $request->ip());

        return back()->with('success', "Exchange request submitted for {$order->order_number} -> {$targetProduct->name}.");
    }
}
