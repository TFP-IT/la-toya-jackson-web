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
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ExchangeController extends Controller
{
    public function __construct(public ExchangeService $exchangeService) {}

    public function index(Request $request): Response
    {
        $productId = $request->integer('product_id');
        $type = $request->query('type');
        $allowedTypes = ['resale', 'swap', 'trade_in', 'repair'];

        $relations = [
            'seller:id,name,membership_tier',
            'counterparty:id,name',
            'product:id,sku,name,slug,tier,base_price,exchange_credit_pct,is_exchangeable,thumbnail_path,gallery,image_url',
            'targetProduct:id,sku,name,base_price',
            'offeredProduct:id,sku,name,base_price',
            'settlementOrder:id,order_number,fulfillment_status,total_amount',
        ];

        $listings = ExchangeListing::with($relations)
            ->where('listing_type', '!=', 'order_exchange')
            ->when($productId > 0, function ($query) use ($productId): void {
                $query->where(function ($inner) use ($productId): void {
                    $inner->where('product_id', $productId)
                        ->orWhere('target_product_id', $productId)
                        ->orWhere('offered_product_id', $productId);
                });
            })
            ->when(in_array($type, $allowedTypes, true), function ($query) use ($type): void {
                $query->where('listing_type', $type);
            })
            ->latest()
            ->get();

        $myListings = [];
        if ($request->user()) {
            $userId = $request->user()->id;
            $myListings = ExchangeListing::with($relations)
                ->where(function ($query) use ($userId): void {
                    $query->where('seller_id', $userId)
                        ->orWhere('counterparty_id', $userId);
                })
                ->latest()
                ->get();
        }

        $products = Product::where('status', 'active')
            ->where('is_exchangeable', true)
            ->orderBy('name')
            ->get(['id', 'sku', 'name', 'base_price', 'exchange_credit_pct']);

        return Inertia::render('Exchange', [
            'listings' => $listings,
            'myListings' => $myListings,
            'products' => $products,
            'filters' => [
                'product_id' => $productId > 0 ? $productId : null,
                'type' => in_array($type, $allowedTypes, true) ? $type : 'all',
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'listing_type' => ['required', 'in:resale,swap,trade_in,repair'],
            'target_product_id' => ['nullable', 'exists:products,id', 'different:product_id'],
            'asking_price' => ['nullable', 'numeric', 'min:0'],
            'condition_grade' => ['required', 'in:mint,excellent,good,needs_repair'],
            'exchange_reason' => ['nullable', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:500'],
        ]);

        $product = Product::where('status', 'active')->findOrFail($data['product_id']);
        abort_if(! $product->is_exchangeable, 422, 'This product is not eligible for LTJ Exchange.');

        if ($data['listing_type'] === 'resale' && (float) ($data['asking_price'] ?? 0) <= 0) {
            throw ValidationException::withMessages([
                'asking_price' => 'Please set a positive asking price for a resale listing.',
            ]);
        }

        $targetProduct = null;
        if (! empty($data['target_product_id'])) {
            $targetProduct = Product::where('status', 'active')->findOrFail($data['target_product_id']);
            abort_if(! $targetProduct->is_exchangeable, 422, 'The requested exchange product is not eligible for LTJ Exchange.');
        }

        $creditAmount = 0.00;
        $priceDifference = 0.00;
        $status = ExchangeListing::STATUS_ACTIVE;

        if ($data['listing_type'] === 'trade_in') {
            $tradeInValue = $this->exchangeService->calculateTradeInCredit($product, $data['condition_grade']);
            if ($targetProduct) {
                $diff = $this->exchangeService->calculateExchangeDifference($tradeInValue, $targetProduct, true);
                $priceDifference = $diff['price_difference'];
                $creditAmount = $diff['credit_amount'];
            } else {
                $creditAmount = $tradeInValue;
            }
            $status = ExchangeListing::STATUS_PENDING_REVIEW;
        } elseif ($data['listing_type'] === 'swap' && $targetProduct) {
            $priceDifference = $this->exchangeService->calculateSwapDifference($product, $targetProduct);
        }

        $listing = ExchangeListing::create([
            'seller_id' => $request->user()->id,
            'product_id' => $product->id,
            'target_product_id' => $targetProduct?->id,
            'listing_type' => $data['listing_type'],
            'asking_price' => $data['listing_type'] === 'resale' ? round((float) $data['asking_price'], 2) : ($data['asking_price'] ?? null),
            'price_difference' => $priceDifference,
            'credit_amount' => $creditAmount,
            'condition_grade' => $data['condition_grade'],
            'exchange_reason' => $data['exchange_reason'] ?? null,
            'description' => $data['description'] ?? null,
            'status' => $status,
        ]);

        AuditLog::record('exchange.created', $listing, [
            'listing_type' => $listing->listing_type,
            'product_id' => $product->id,
            'target_product_id' => $targetProduct?->id,
        ], $request->user(), $request->ip());

        $message = $listing->listing_type === 'trade_in'
            ? 'Trade-in request submitted for review (est. $'.number_format((float) ($creditAmount > 0 ? $creditAmount : $this->exchangeService->calculateTradeInCredit($product, $data['condition_grade'])), 2).' credit).'
            : 'Listing published to LTJ Exchange.';

        return back()->with('success', $message);
    }

    public function purchase(Request $request, ExchangeListing $listing): RedirectResponse
    {
        abort_if($listing->listing_type !== 'resale', 422, 'Only resale listings can be purchased directly via escrow.');
        abort_if($listing->status !== ExchangeListing::STATUS_ACTIVE, 422, 'This listing is no longer available.');
        abort_if($listing->seller_id === $request->user()->id, 422, 'You cannot purchase your own listing.');

        $listing->loadMissing('product');
        $price = (float) ($listing->asking_price ?? 0);
        $commission = round($price * 0.10, 2);

        DB::transaction(function () use ($listing, $request, $price, $commission): void {
            $order = Order::create([
                'order_number' => 'LTJ-EXC-'.now()->format('Ymd').'-'.strtoupper(Str::random(4)),
                'user_id' => $request->user()->id,
                'order_type' => 'exchange',
                'subtotal' => $price,
                'points_redeemed' => 0,
                'total_amount' => $price,
                'payment_status' => 'paid',
                'fulfillment_status' => 'escrow_hold',
            ]);

            if ($listing->product) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $listing->product->id,
                    'sku' => $listing->product->sku,
                    'product_name' => $listing->product->name,
                    'tier' => $listing->product->tier,
                    'quantity' => 1,
                    'unit_price' => $price,
                    'line_total' => $price,
                ]);
            }

            $listing->update([
                'status' => ExchangeListing::STATUS_IN_ESCROW,
                'counterparty_id' => $request->user()->id,
                'settlement_order_id' => $order->id,
            ]);

            AuditLog::record('exchange.escrow_created', $listing, [
                'order_number' => $order->order_number,
                'commission_10pct' => $commission,
            ], $request->user(), $request->ip());
        });

        return back()->with('success', "Escrow initiated for listing #{$listing->id} (10% fee: \$".number_format($commission, 2).').');
    }

    public function proposeSwap(Request $request, ExchangeListing $listing): RedirectResponse
    {
        abort_if($listing->listing_type !== 'swap', 422, 'Swap proposals are only supported on swap listings.');
        abort_if($listing->status !== ExchangeListing::STATUS_ACTIVE, 422, 'This swap listing is no longer open for proposals.');
        abort_if($listing->seller_id === $request->user()->id, 422, 'You cannot propose a swap on your own listing.');

        $data = $request->validate([
            'offered_product_id' => ['required', 'exists:products,id'],
            'condition_grade' => ['required', 'in:mint,excellent,good,needs_repair'],
            'exchange_reason' => ['nullable', 'string', 'max:120'],
        ]);

        $offeredProduct = Product::where('status', 'active')->findOrFail($data['offered_product_id']);
        abort_if(! $offeredProduct->is_exchangeable, 422, 'The offered product is not eligible for LTJ Exchange.');

        if ($listing->target_product_id !== null && (int) $offeredProduct->id !== (int) $listing->target_product_id) {
            throw ValidationException::withMessages([
                'offered_product_id' => 'Seller requested a specific product for this swap.',
            ]);
        }

        $listing->loadMissing('product');
        $priceDiff = $this->exchangeService->calculateSwapDifference($listing->product, $offeredProduct);

        $listing->update([
            'counterparty_id' => $request->user()->id,
            'offered_product_id' => $offeredProduct->id,
            'price_difference' => $priceDiff,
            'exchange_reason' => $data['exchange_reason'] ?? "Counterparty condition: {$data['condition_grade']}",
            'status' => ExchangeListing::STATUS_PENDING_REVIEW,
        ]);

        AuditLog::record('exchange.swap_proposed', $listing, [
            'offered_product_id' => $offeredProduct->id,
            'price_difference' => $priceDiff,
        ], $request->user(), $request->ip());

        return back()->with('success', "Swap proposal submitted for {$listing->product?->name}. Waiting for seller response.");
    }

    public function respondSwap(Request $request, ExchangeListing $listing): RedirectResponse
    {
        abort_unless($listing->seller_id === $request->user()->id, 403);
        abort_if(
            $listing->listing_type !== 'swap'
            || $listing->status !== ExchangeListing::STATUS_PENDING_REVIEW
            || $listing->counterparty_id === null,
            422,
            'No pending swap proposal exists on this listing.'
        );

        $data = $request->validate([
            'decision' => ['required', 'in:accept,reject'],
        ]);

        if ($data['decision'] === 'reject') {
            $listing->update([
                'counterparty_id' => null,
                'offered_product_id' => null,
                'price_difference' => 0.00,
                'exchange_reason' => null,
                'status' => ExchangeListing::STATUS_ACTIVE,
            ]);

            AuditLog::record('exchange.swap_rejected', $listing, [], $request->user(), $request->ip());

            return back()->with('success', 'Swap proposal declined. Listing is active again.');
        }

        DB::transaction(function () use ($listing, $request): void {
            $listing->loadMissing('product');
            $settlementAmount = max(0.00, (float) $listing->price_difference);

            $order = Order::create([
                'order_number' => 'LTJ-SWP-'.now()->format('Ymd').'-'.strtoupper(Str::random(4)),
                'user_id' => $listing->counterparty_id,
                'order_type' => 'exchange',
                'subtotal' => $settlementAmount,
                'points_redeemed' => 0,
                'total_amount' => $settlementAmount,
                'payment_status' => 'paid',
                'fulfillment_status' => 'escrow_hold',
            ]);

            $listing->update([
                'status' => ExchangeListing::STATUS_IN_ESCROW,
                'settlement_order_id' => $order->id,
            ]);

            AuditLog::record('exchange.swap_accepted', $listing, [
                'order_number' => $order->order_number,
                'price_difference' => $settlementAmount,
            ], $request->user(), $request->ip());
        });

        return back()->with('success', 'Swap proposal accepted and placed into LTJ Escrow.');
    }
}
