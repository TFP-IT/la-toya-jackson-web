<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Modules\Exchange\Models\ExchangeListing;
use App\Modules\Exchange\Services\ExchangeService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class ExchangeController extends Controller
{
    public function __construct(public ExchangeService $exchangeService) {}

    public function index(Request $request): View
    {
        $typeFilter = $request->query('type', 'all');
        $statusFilter = $request->query('status', 'all');

        $allowedTypes = ['resale', 'swap', 'trade_in', 'order_exchange', 'repair'];
        $allowedStatuses = [
            ExchangeListing::STATUS_ACTIVE,
            ExchangeListing::STATUS_PENDING_REVIEW,
            ExchangeListing::STATUS_IN_ESCROW,
            ExchangeListing::STATUS_APPROVED,
            ExchangeListing::STATUS_COMPLETED,
            ExchangeListing::STATUS_REJECTED,
            ExchangeListing::STATUS_CANCELLED,
        ];

        $listings = ExchangeListing::with([
            'seller:id,name,email',
            'counterparty:id,name,email',
            'product:id,sku,name,base_price,stock_qty,is_exchangeable,exchange_credit_pct',
            'targetProduct:id,sku,name,base_price,stock_qty',
            'offeredProduct:id,sku,name,base_price',
            'order:id,order_number,total_amount',
            'settlementOrder:id,order_number,fulfillment_status,total_amount',
        ])
            ->when(in_array($typeFilter, $allowedTypes, true), function ($query) use ($typeFilter): void {
                $query->where('listing_type', $typeFilter);
            })
            ->when(in_array($statusFilter, $allowedStatuses, true), function ($query) use ($statusFilter): void {
                $query->where('status', $statusFilter);
            })
            ->latest()
            ->get();

        return view('admin.exchanges.index', compact('listings', 'typeFilter', 'statusFilter'));
    }

    public function update(Request $request, ExchangeListing $listing): RedirectResponse
    {
        $data = $request->validate([
            'action' => ['required', 'in:approve,complete,reject'],
            'admin_notes' => ['nullable', 'string', 'max:255'],
        ]);

        match ($data['action']) {
            'approve' => $this->exchangeService->approve($listing, $request->user(), $data['admin_notes'] ?? null),
            'complete' => $this->exchangeService->complete($listing, $request->user(), $data['admin_notes'] ?? null),
            'reject' => $this->exchangeService->reject($listing, $request->user(), $data['admin_notes'] ?? null),
        };

        return redirect()
            ->route('admin.exchanges.index')
            ->with('success', "Exchange #{$listing->id} updated ({$data['action']}).");
    }
}
