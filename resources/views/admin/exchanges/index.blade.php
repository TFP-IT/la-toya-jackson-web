@extends('admin.layouts.app')

@section('title', 'Product Exchanges')
@section('header', 'Exchange & Trade-In Queue')

@section('content')
    <div class="space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-4">
            <p class="text-sm text-gray-500 dark:text-gray-400">
                Review circular resales, peer swaps, store-credit trade-ins, and post-purchase order item exchanges.
            </p>

            <div class="flex flex-wrap items-center gap-2">
                @foreach (['all' => 'All Types', 'order_exchange' => 'Order Exchanges', 'trade_in' => 'Trade-Ins', 'swap' => 'Swaps', 'resale' => 'Resales', 'repair' => 'Repairs'] as $key => $label)
                    <a href="{{ route('admin.exchanges.index', array_filter(['type' => $key === 'all' ? null : $key, 'status' => $statusFilter === 'all' ? null : $statusFilter])) }}"
                       class="px-3 py-1.5 rounded-lg text-xs font-medium border {{ $typeFilter === $key ? 'bg-brand-500 text-white border-brand-500' : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5' }}">
                        {{ $label }}
                    </a>
                @endforeach
            </div>
        </div>

        <div class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-white/3 overflow-hidden">
            <div class="overflow-x-auto">
                <table class="w-full text-sm text-left">
                    <thead class="bg-gray-50 dark:bg-white/3 text-xs uppercase text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-800">
                        <tr>
                            <th class="px-5 py-3.5">Exchange</th>
                            <th class="px-5 py-3.5">Products</th>
                            <th class="px-5 py-3.5">Member / Parties</th>
                            <th class="px-5 py-3.5">Financials</th>
                            <th class="px-5 py-3.5">Status</th>
                            <th class="px-5 py-3.5 text-right">Decision</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-200 dark:divide-gray-800">
                        @forelse ($listings as $listing)
                            <tr>
                                <td class="px-5 py-4">
                                    <div class="font-mono text-xs text-brand-500 dark:text-brand-400">
                                        #{{ $listing->id }} · {{ strtoupper(str_replace('_', ' ', $listing->listing_type)) }}
                                    </div>
                                    <div class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                        Condition: {{ $listing->condition_grade }}
                                    </div>
                                    @if ($listing->exchange_reason)
                                        <div class="text-xs text-gray-500 dark:text-gray-400">
                                            Reason: {{ str_replace('_', ' ', $listing->exchange_reason) }}
                                        </div>
                                    @endif
                                </td>
                                <td class="px-5 py-4">
                                    <div class="font-medium text-gray-800 dark:text-white/90">{{ $listing->product?->name }}</div>
                                    <div class="text-xs font-mono text-gray-500 dark:text-gray-400">{{ $listing->product?->sku }}</div>
                                    @if ($listing->targetProduct)
                                        <div class="text-xs text-brand-500 dark:text-brand-400 mt-1">
                                            → Replacement: {{ $listing->targetProduct->sku }} · {{ $listing->targetProduct->name }}
                                        </div>
                                    @endif
                                    @if ($listing->offeredProduct)
                                        <div class="text-xs text-success-600 dark:text-success-500 mt-1">
                                            ⇄ Swap Offer: {{ $listing->offeredProduct->sku }} · {{ $listing->offeredProduct->name }}
                                        </div>
                                    @endif
                                </td>
                                <td class="px-5 py-4">
                                    <div class="text-gray-800 dark:text-white/90">{{ $listing->seller?->name }}</div>
                                    @if ($listing->counterparty)
                                        <div class="text-xs text-gray-500 dark:text-gray-400">With: {{ $listing->counterparty->name }}</div>
                                    @endif
                                    @if ($listing->order)
                                        <div class="text-xs font-mono text-gray-500 dark:text-gray-400 mt-0.5">Orig: {{ $listing->order->order_number }}</div>
                                    @endif
                                    @if ($listing->settlementOrder)
                                        <div class="text-xs font-mono text-brand-500 dark:text-brand-400 mt-0.5">
                                            Settle: {{ $listing->settlementOrder->order_number }} ({{ $listing->settlementOrder->fulfillment_status }})
                                        </div>
                                    @endif
                                </td>
                                <td class="px-5 py-4 text-xs">
                                    @if ($listing->asking_price !== null)
                                        <div class="text-gray-800 dark:text-white/90 font-semibold">Asking: ${{ number_format((float) $listing->asking_price, 2) }}</div>
                                    @endif
                                    @if ((float) $listing->credit_amount > 0)
                                        <div class="text-success-600 dark:text-success-500 font-semibold">Credit: ${{ number_format((float) $listing->credit_amount, 2) }}</div>
                                    @endif
                                    @if ((float) $listing->price_difference != 0.0)
                                        <div class="text-gray-500 dark:text-gray-400">
                                            Diff: {{ (float) $listing->price_difference > 0 ? '+' : '' }}${{ number_format((float) $listing->price_difference, 2) }}
                                        </div>
                                    @endif
                                </td>
                                <td class="px-5 py-4">
                                    @php
                                        $badge = match ($listing->status) {
                                            'completed', 'approved' => 'bg-success-50 dark:bg-success-500/15 text-success-600 dark:text-success-500',
                                            'rejected', 'cancelled' => 'bg-error-50 dark:bg-error-500/15 text-error-600 dark:text-error-500',
                                            'pending_review', 'in_escrow' => 'bg-warning-50 dark:bg-warning-500/15 text-warning-600 dark:text-orange-400',
                                            default => 'bg-gray-100 dark:bg-white/5 text-gray-800 dark:text-white/90',
                                        };
                                    @endphp
                                    <span class="px-2.5 py-1 rounded-full text-[11px] uppercase {{ $badge }}">
                                        {{ str_replace('_', ' ', $listing->status) }}
                                    </span>
                                    @if ($listing->admin_notes)
                                        <div class="text-xs text-gray-500 dark:text-gray-400 mt-1">{{ $listing->admin_notes }}</div>
                                    @endif
                                </td>
                                <td class="px-5 py-4 text-right">
                                    @if (in_array($listing->status, ['completed', 'rejected', 'cancelled'], true))
                                        <span class="text-xs text-gray-500 dark:text-gray-400">Closed</span>
                                    @else
                                        @can('exchanges.update')
                                            <div class="inline-flex flex-wrap items-center justify-end gap-2">
                                                @if ($listing->status === 'pending_review')
                                                    <form method="POST" action="{{ route('admin.exchanges.update', $listing) }}" class="inline">
                                                        @csrf
                                                        @method('PATCH')
                                                        <input type="hidden" name="action" value="approve">
                                                        <button type="submit" class="px-2.5 py-1.5 rounded-lg bg-brand-500 text-white text-xs font-semibold hover:bg-brand-600 cursor-pointer">
                                                            Approve
                                                        </button>
                                                    </form>
                                                @endif

                                                <form method="POST" action="{{ route('admin.exchanges.update', $listing) }}" class="inline">
                                                    @csrf
                                                    @method('PATCH')
                                                    <input type="hidden" name="action" value="complete">
                                                    <button type="submit" class="px-2.5 py-1.5 rounded-lg bg-success-500 text-white text-xs font-semibold hover:bg-success-600 cursor-pointer">
                                                        Complete
                                                    </button>
                                                </form>

                                                <form method="POST" action="{{ route('admin.exchanges.update', $listing) }}" class="inline-flex items-center gap-1.5">
                                                    @csrf
                                                    @method('PATCH')
                                                    <input type="hidden" name="action" value="reject">
                                                    <input type="text" name="admin_notes" placeholder="Reason (optional)"
                                                           class="w-28 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 px-2 py-1.5 text-xs text-gray-800 dark:text-white/90">
                                                    <button type="submit" class="px-2.5 py-1.5 rounded-lg bg-error-500 text-white text-xs font-semibold hover:bg-error-600 cursor-pointer">
                                                        Reject
                                                    </button>
                                                </form>
                                            </div>
                                        @else
                                            <span class="text-xs text-gray-500 dark:text-gray-400">Read-only</span>
                                        @endcan
                                    @endif
                                </td>
                            </tr>
                        @empty
                            <tr>
                                <td colspan="6" class="px-5 py-8 text-center text-gray-500 dark:text-gray-400">No exchange listings or requests found.</td>
                            </tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
        </div>
    </div>
@endsection
