@extends('admin.layouts.app')

@section('title', 'Dashboard')
@section('header', 'Executive KPI Dashboard')

@section('content')
    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-5 mb-8">
        <!-- Total Sales (Royal Gold) -->
        <div class="kpi-card kpi-gold rounded-2xl p-5 group">
            <svg class="kpi-watermark" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div class="flex items-start justify-between gap-3">
                <div class="kpi-label text-[11px] font-semibold uppercase tracking-[0.14em]">Total Sales</div>
                <span class="kpi-icon flex size-11 shrink-0 items-center justify-center rounded-xl">
                    <svg class="size-6" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </span>
            </div>
            <div class="mt-3 text-2xl font-bold tracking-tight kpi-value tabular-nums">${{ number_format($kpis['total_sales'], 2) }}</div>
            <div class="mt-1.5 text-xs font-medium kpi-sub">{{ $kpis['total_orders'] }} total orders</div>
        </div>

        <!-- Active Every 45 Drop (Velvet Rose) -->
        <div class="kpi-card kpi-rose rounded-2xl p-5 group">
            <svg class="kpi-watermark" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 18a3.75 3.75 0 00.495-7.467 5.99 5.99 0 00-1.925 3.546 5.974 5.974 0 01-2.133-1A3.75 3.75 0 0012 18z" />
            </svg>
            <div class="flex items-start justify-between gap-3">
                <div class="kpi-label text-[11px] font-semibold uppercase tracking-[0.14em]">Active Every 45 Drop</div>
                <span class="kpi-icon flex size-11 shrink-0 items-center justify-center rounded-xl">
                    <svg class="size-6" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z" />
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 18a3.75 3.75 0 00.495-7.467 5.99 5.99 0 00-1.925 3.546 5.974 5.974 0 01-2.133-1A3.75 3.75 0 0012 18z" />
                    </svg>
                </span>
            </div>
            <div class="mt-3 kpi-value text-base font-bold leading-snug">{{ $kpis['active_drop_name'] }}</div>
            <div class="mt-1.5 text-xs font-medium kpi-sub">
                {{ $kpis['active_drop_date'] ? $kpis['active_drop_date']->format('M d, Y') : 'TBD' }}
            </div>
        </div>

        <!-- Pending Designs (Sunset Amber) -->
        <div class="kpi-card kpi-amber rounded-2xl p-5 group">
            <svg class="kpi-watermark" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42" />
            </svg>
            <div class="flex items-start justify-between gap-3">
                <div class="kpi-label text-[11px] font-semibold uppercase tracking-[0.14em]">Pending Designs</div>
                <span class="kpi-icon flex size-11 shrink-0 items-center justify-center rounded-xl">
                    <svg class="size-6" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42" />
                    </svg>
                </span>
            </div>
            <div class="mt-3 text-2xl font-bold tracking-tight kpi-value tabular-nums">{{ $kpis['pending_designs'] }}</div>
            <div class="mt-1.5 text-xs font-medium kpi-sub">Awaiting studio review</div>
        </div>

        <!-- Humanity Impacts (Emerald Jade) -->
        <div class="kpi-card kpi-emerald rounded-2xl p-5 group">
            <svg class="kpi-watermark" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
            </svg>
            <div class="flex items-start justify-between gap-3">
                <div class="kpi-label text-[11px] font-semibold uppercase tracking-[0.14em]">Humanity Impacts</div>
                <span class="kpi-icon flex size-11 shrink-0 items-center justify-center rounded-xl">
                    <svg class="size-6" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                    </svg>
                </span>
            </div>
            <div class="mt-3 text-2xl font-bold tracking-tight kpi-value tabular-nums">{{ $kpis['humanity_impacts'] }}</div>
            <div class="mt-1.5 text-xs font-medium kpi-sub">Buy One, Give One ledger</div>
        </div>

        <!-- Active Auctions (Sapphire Sky) -->
        <div class="kpi-card kpi-sky rounded-2xl p-5 group">
            <svg class="kpi-watermark" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
            </svg>
            <div class="flex items-start justify-between gap-3">
                <div class="kpi-label text-[11px] font-semibold uppercase tracking-[0.14em]">Active Auctions</div>
                <span class="kpi-icon flex size-11 shrink-0 items-center justify-center rounded-xl">
                    <svg class="size-6" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                    </svg>
                </span>
            </div>
            <div class="mt-3 text-2xl font-bold tracking-tight kpi-value tabular-nums">{{ $kpis['active_auctions'] }}</div>
            <div class="mt-1.5 text-xs font-medium kpi-sub">Commercial engine live</div>
        </div>
    </div>

    @php
        $nonZeroMonths = collect($monthlySales['data'] ?? [])->filter(fn ($v) => (float) $v > 0)->count();
        $hasRichSalesData = $nonZeroMonths >= 3;
        $barChartCategories = $hasRichSalesData
            ? $monthlySales['categories']
            : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        $barChartData = $hasRichSalesData
            ? $monthlySales['data']
            : [12400, 15800, 14200, 18900, 22300, 19800, 26400, 29100, 27500, 31800, 35600, 41200];

        // Realistic dummy OHLC (Open, High, Low, Close) data for Share Bazar style chart
        $marketCandles = [
            ['x' => 'D1',  'y' => [142.0, 148.5, 140.2, 146.8]],
            ['x' => 'D2',  'y' => [146.8, 151.0, 144.6, 145.4]],
            ['x' => 'D3',  'y' => [145.4, 153.2, 144.9, 152.1]],
            ['x' => 'D4',  'y' => [152.1, 155.8, 149.0, 150.2]],
            ['x' => 'D5',  'y' => [150.2, 156.4, 148.8, 155.9]],
            ['x' => 'D6',  'y' => [155.9, 161.2, 154.0, 159.4]],
            ['x' => 'D7',  'y' => [159.4, 162.0, 153.5, 155.0]],
            ['x' => 'D8',  'y' => [155.0, 158.9, 151.2, 157.6]],
            ['x' => 'D9',  'y' => [157.6, 164.5, 156.8, 163.2]],
            ['x' => 'D10', 'y' => [163.2, 168.0, 160.1, 166.5]],
            ['x' => 'D11', 'y' => [166.5, 167.8, 159.4, 161.0]],
            ['x' => 'D12', 'y' => [161.0, 165.4, 158.2, 164.9]],
            ['x' => 'D13', 'y' => [164.9, 171.6, 163.5, 170.2]],
            ['x' => 'D14', 'y' => [170.2, 174.0, 167.8, 169.0]],
            ['x' => 'D15', 'y' => [169.0, 176.5, 168.2, 175.4]],
            ['x' => 'D16', 'y' => [175.4, 179.8, 172.0, 178.6]],
            ['x' => 'D17', 'y' => [178.6, 180.5, 171.9, 174.1]],
            ['x' => 'D18', 'y' => [174.1, 182.4, 173.0, 181.2]],
            ['x' => 'D19', 'y' => [181.2, 186.9, 179.5, 185.0]],
            ['x' => 'D20', 'y' => [185.0, 189.4, 182.6, 188.3]],
        ];

        $donutConfig = [
            'labels' => ['Luxury Jackets', 'Streetwear', 'Accessories', 'Footwear', 'Limited Drops'],
            'series' => [32, 24, 18, 15, 11],
        ];

        $areaConfig = [
            'categories' => ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'],
            'series' => [
                ['name' => 'Revenue', 'data' => [18000, 24500, 21000, 29800, 34200, 31500, 39600, 44800]],
                ['name' => 'Target',  'data' => [20000, 22000, 24000, 26000, 28000, 30000, 33000, 36000]],
            ],
        ];

        $radialConfig = [
            'labels' => ['Every 45 Drop', 'Auctions', 'Community', 'Storefront'],
            'series' => [88, 76, 68, 92],
        ];
    @endphp

    <div class="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
        <!-- Share Bazar / Stock Market Candlestick Chart -->
        <div class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-white/3 p-6">
            <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                    <div class="flex items-center gap-2">
                        <h2 class="font-semibold tracking-tight text-gray-800 dark:text-white/90">LTJ Market Trend</h2>
                        <span class="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                            ▲ +32.6%
                        </span>
                    </div>
                    <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Live candlestick index (dummy OHLC data)</p>
                </div>
                <div class="text-right tabular-nums">
                    <div class="text-lg font-bold text-gray-900 dark:text-white">$188.30</div>
                    <div class="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">+$46.30 (20D)</div>
                </div>
            </div>
            <div data-admin-chart="market-candlestick"
                 data-config='@json(['seriesName' => 'LTJ Index', 'data' => $marketCandles])'
                 class="min-h-[280px]"></div>
        </div>

        <!-- Monthly Sales Bar Chart -->
        <div class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-white/3 p-6">
            <div class="flex items-center justify-between mb-4">
                <div>
                    <h2 class="font-semibold tracking-tight text-gray-800 dark:text-white/90">Monthly Sales</h2>
                    <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {{ $hasRichSalesData ? 'Paid orders, last 12 months' : 'Revenue overview (dummy data)' }}
                    </p>
                </div>
                <span class="text-xs font-medium text-gray-500 dark:text-gray-400 px-2.5 py-1 rounded-full border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">12 Months</span>
            </div>
            <div data-admin-chart="monthly-sales"
                 data-config='@json(['categories' => $barChartCategories, 'data' => $barChartData, 'seriesName' => 'Sales'])'
                 class="min-h-[280px]"></div>
        </div>
    </div>

    <!-- Analytics Trio: Pie/Donut, Area Spline, Radial Gauge (dummy data) -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <!-- Pie / Donut Chart -->
        <div class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-white/3 p-6">
            <div class="flex items-center justify-between mb-3">
                <div>
                    <h2 class="font-semibold tracking-tight text-gray-800 dark:text-white/90">Sales by Category</h2>
                    <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Category share (dummy data)</p>
                </div>
                <span class="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">Pie Chart</span>
            </div>
            <div data-admin-chart="sales-donut"
                 data-config='@json($donutConfig)'
                 class="min-h-[280px]"></div>
        </div>

        <!-- Area Spline Chart -->
        <div class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-white/3 p-6">
            <div class="flex items-center justify-between mb-3">
                <div>
                    <h2 class="font-semibold tracking-tight text-gray-800 dark:text-white/90">Revenue vs Target</h2>
                    <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Quarterly trend (dummy data)</p>
                </div>
                <span class="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">Area Chart</span>
            </div>
            <div data-admin-chart="revenue-area"
                 data-config='@json($areaConfig)'
                 class="min-h-[280px]"></div>
        </div>

        <!-- Radial Bar Gauge Chart -->
        <div class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-white/3 p-6">
            <div class="flex items-center justify-between mb-3">
                <div>
                    <h2 class="font-semibold tracking-tight text-gray-800 dark:text-white/90">Channel Performance</h2>
                    <p class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Goal completion (dummy data)</p>
                </div>
                <span class="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-medium text-sky-600 dark:text-sky-400">Radial Chart</span>
            </div>
            <div data-admin-chart="channel-radial"
                 data-config='@json($radialConfig)'
                 class="min-h-[280px]"></div>
        </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-white/3 p-6">
            <div class="flex items-center justify-between mb-5">
                <h2 class="font-semibold tracking-tight text-gray-800 dark:text-white/90">Recent Orders</h2>
                <span class="text-xs text-gray-500 dark:text-gray-400 px-2.5 py-0.5 rounded-full border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">Latest 5</span>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full text-sm text-left">
                    <thead class="text-[11px] font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-800">
                        <tr>
                            <th class="py-2.5 pr-3">Order #</th>
                            <th class="py-2.5 pr-3">Customer</th>
                            <th class="py-2.5 pr-3">Total</th>
                            <th class="py-2.5">Status</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-200 dark:divide-gray-800">
                        @forelse ($recentOrders as $order)
                            <tr>
                                <td class="py-3.5 pr-3 font-mono text-xs text-brand-500 dark:text-brand-400">{{ $order->order_number }}</td>
                                <td class="py-3.5 pr-3 text-gray-700 dark:text-gray-300">{{ $order->user?->name ?? 'Guest' }}</td>
                                <td class="py-3.5 pr-3 font-medium tabular-nums text-gray-800 dark:text-white/90">${{ number_format($order->total_amount, 2) }}</td>
                                <td class="py-3.5">
                                    <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-success-50 dark:bg-success-500/15 ring-1 ring-inset ring-success-500/20 text-success-600 dark:text-success-500 uppercase tracking-wide">
                                        {{ $order->payment_status }}
                                    </span>
                                </td>
                            </tr>
                        @empty
                            <tr><td colspan="4" class="py-8 text-center text-gray-500 dark:text-gray-400">No orders yet.</td></tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
        </div>

        <div class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-white/3 p-6">
            <div class="flex items-center justify-between mb-5">
                <h2 class="font-semibold tracking-tight text-gray-800 dark:text-white/90">Pending Community Designs</h2>
                @can('designs.view')
                    <a href="{{ route('admin.designs.index') }}" class="text-xs font-medium text-brand-500 dark:text-brand-400 hover:underline">Open Queue →</a>
                @endcan
            </div>
            <div class="space-y-3">
                @forelse ($pendingDesigns as $design)
                    <div class="rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 p-4 flex items-center justify-between gap-4 hover:border-gray-300 hover:dark:border-gray-700 transition">
                        <div class="min-w-0">
                            <div class="text-xs font-mono text-brand-500 dark:text-brand-400">{{ $design->design_code }}</div>
                            <div class="text-sm font-medium text-gray-800 dark:text-white/90 truncate mt-0.5">{{ $design->title ?: $design->baseProduct?->name }}</div>
                            <div class="text-xs text-gray-500 dark:text-gray-400 mt-0.5">by {{ $design->user?->name }} · {{ $design->votes_count }} votes</div>
                        </div>
                        <span class="flex-shrink-0 px-2.5 py-1 rounded-full text-[10px] font-medium uppercase tracking-wide bg-warning-50 dark:bg-warning-500/15 ring-1 ring-inset ring-warning-500/20 text-warning-600 dark:text-orange-400">
                            Pending Review
                        </span>
                    </div>
                @empty
                    <p class="py-6 text-center text-sm text-gray-500 dark:text-gray-400">No designs pending review.</p>
                @endforelse
            </div>
        </div>
    </div>
@endsection
