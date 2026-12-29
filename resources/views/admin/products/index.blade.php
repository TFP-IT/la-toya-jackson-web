@extends('admin.layouts.app')

@section('title', 'Products')
@section('header', 'Product Catalog Management')

@section('content')
    <div class="space-y-6">
        <div class="flex items-center justify-between">
            <p class="text-sm text-gray-500 dark:text-gray-400">
                @if ($search !== '')
                    {{ $products->count() }} {{ \Illuminate\Support\Str::plural('result', $products->count()) }} for &ldquo;{{ $search }}&rdquo;
                    <a href="{{ route('admin.products.index') }}" class="ms-2 text-brand-500 underline">Clear</a>
                @else
                    Manage FAST and PRESTIGE SKUs across Every 45 and Legacy collections.
                @endif
            </p>
            @can('products.create')
                <a href="{{ route('admin.products.create') }}"
                   class="px-4 py-2 rounded-xl bg-brand-500 text-white text-xs font-semibold uppercase tracking-wider hover:bg-brand-600 transition cursor-pointer">+ New Product</a>
            @endcan
        </div>

        <div class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-white/3 overflow-hidden">
            <div class="overflow-x-auto">
                <table class="w-full text-sm text-left">
                    <thead class="bg-gray-50 dark:bg-white/3 text-xs uppercase text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-800">
                        <tr>
                            <th class="px-5 py-3.5">SKU</th>
                            <th class="px-5 py-3.5">Product</th>
                            <th class="px-5 py-3.5">Collection</th>
                            <th class="px-5 py-3.5">Category</th>
                            <th class="px-5 py-3.5">Brand</th>
                            <th class="px-5 py-3.5">Tier</th>
                            <th class="px-5 py-3.5">Price</th>
                            <th class="px-5 py-3.5">Stock</th>
                            <th class="px-5 py-3.5">Studio</th>
                            <th class="px-5 py-3.5">Exchange</th>
                            <th class="px-5 py-3.5 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-200 dark:divide-gray-800">
                        @foreach ($products as $product)
                            <tr class="hover:bg-gray-50 hover:dark:bg-white/3">
                                <td class="px-5 py-3.5 font-mono text-xs text-brand-500 dark:text-brand-400">{{ $product->sku }}</td>
                                <td class="px-5 py-3.5 font-medium text-gray-800 dark:text-white/90">
                                    <div class="flex items-center gap-3">
                                        @if ($product->thumbnail_url)
                                            <img src="{{ $product->thumbnail_url }}" alt="" class="h-10 w-10 rounded-lg object-cover border border-gray-200 dark:border-gray-800">
                                        @endif
                                        <div>
                                            {{ $product->name }}
                                            @if ($product->status !== 'active')
                                                <span class="ml-1 px-1.5 py-0.5 rounded-full text-[10px] uppercase bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-gray-400">{{ $product->status }}</span>
                                            @endif
                                            @if ($product->variants_count)
                                                <p class="text-[11px] font-normal text-gray-500 dark:text-gray-400">{{ $product->variants_count }} variants</p>
                                            @endif
                                        </div>
                                    </div>
                                </td>
                                <td class="px-5 py-3.5 text-gray-700 dark:text-gray-300">{{ $product->collection?->name ?? '—' }}</td>
                                <td class="px-5 py-3.5 text-gray-700 dark:text-gray-300">{{ $product->category?->full_name ?? '—' }}</td>
                                <td class="px-5 py-3.5 text-gray-700 dark:text-gray-300">{{ $product->brand?->name ?? '—' }}</td>
                                <td class="px-5 py-3.5">
                                    <span class="px-2 py-0.5 rounded-full text-[11px] uppercase {{ $product->tier === 'prestige' ? 'bg-brand-50 dark:bg-brand-500/15 text-brand-500 dark:text-brand-400' : 'bg-blue-light-50 dark:bg-blue-light-500/15 text-blue-light-500' }}">
                                        {{ $product->tier }}
                                    </span>
                                </td>
                                <td class="px-5 py-3.5 text-gray-800 dark:text-white/90">
                                    @if ($product->hasActiveDiscount())
                                        <span class="text-xs text-gray-400 line-through">${{ number_format($product->base_price, 2) }}</span>
                                        ${{ number_format($product->final_price, 2) }}
                                    @else
                                        ${{ number_format($product->base_price, 2) }}
                                    @endif
                                </td>
                                <td class="px-5 py-3.5 text-gray-700 dark:text-gray-300">{{ $product->stock_qty }}</td>
                                <td class="px-5 py-3.5 text-xs">{{ $product->is_customizable ? 'Enabled' : 'Locked' }}</td>
                                <td class="px-5 py-3.5 text-xs">
                                    @can('products.update')
                                        <form method="POST" action="{{ route('admin.products.toggleExchange', $product) }}" class="inline-flex items-center gap-1.5">
                                            @csrf
                                            @method('PATCH')
                                            <input type="hidden" name="is_exchangeable" value="{{ $product->is_exchangeable ? 0 : 1 }}">
                                            <input type="hidden" name="exchange_credit_pct" value="{{ $product->exchange_credit_pct ?? 70 }}">
                                            <button type="submit" class="px-2 py-0.5 rounded-full text-[11px] font-medium cursor-pointer {{ $product->is_exchangeable ? 'bg-success-50 dark:bg-success-500/15 text-success-600 dark:text-success-500' : 'bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-gray-400' }}">
                                                {{ $product->is_exchangeable ? "Enabled ({$product->exchange_credit_pct}%)" : 'Disabled' }}
                                            </button>
                                        </form>
                                    @else
                                        <span>{{ $product->is_exchangeable ? "Enabled ({$product->exchange_credit_pct}%)" : 'Disabled' }}</span>
                                    @endcan
                                </td>
                                <td class="px-5 py-3.5 text-right">
                                    <div class="flex items-center justify-end gap-1">
                                        @can('products.update')
                                            <x-ui.icon-action :href="route('admin.products.edit', $product)" label="Edit {{ $product->name }}"><x-svg.pencil class="size-4" /></x-ui.icon-action>
                                        @endcan
                                        @can('products.create')
                                            <form method="POST" action="{{ route('admin.products.duplicate', $product) }}">
                                                @csrf
                                                <x-ui.icon-action label="Duplicate {{ $product->name }}"><svg class="size-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path stroke-linecap="round" d="M15 5.5A1.5 1.5 0 0013.500 4h-8A1.5 1.5 0 004 5.500v8A1.5 1.5 0 005.500 15"/></svg></x-ui.icon-action>
                                            </form>
                                        @endcan
                                        @can('products.delete')
                                            <form method="POST" action="{{ route('admin.products.destroy', $product) }}" data-confirm="Delete {{ $product->name }}?">
                                                @csrf
                                                @method('DELETE')
                                                <x-ui.icon-action tone="danger" label="Delete {{ $product->name }}"><x-svg.trash-bin class="size-4" /></x-ui.icon-action>
                                            </form>
                                        @endcan
                                        @cannot('products.update')
                                            @cannot('products.delete')
                                                <span class="text-xs text-gray-500 dark:text-gray-400">Read-only</span>
                                            @endcannot
                                        @endcannot
                                    </div>
                                </td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        </div>
    </div>
@endsection
