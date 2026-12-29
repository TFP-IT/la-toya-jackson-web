// Import only the chart types used below; the full 'apexcharts' bundle is about 1 MB.
import ApexCharts from 'apexcharts/core';
import 'apexcharts/area';
import 'apexcharts/bar';
import 'apexcharts/candlestick';
import 'apexcharts/donut';
import 'apexcharts/radialBar';
import 'apexcharts/features/legend';

const isDark = () => document.documentElement.classList.contains('dark');

/**
 * Renders a monthly bar chart from
 * `<div data-admin-chart="monthly-sales" data-config='{"categories":[],"data":[],"seriesName":""}'>`
 * and rebuilds it whenever the light / dark theme is toggled.
 */
function monthlySales(el) {
    const { categories, data, seriesName } = JSON.parse(el.dataset.config || '{}');

    const build = (dark) => ({
        series: [{ name: seriesName, data }],
        colors: ['#465FFF'],
        chart: { fontFamily: 'Outfit, sans-serif', type: 'bar', height: 280, toolbar: { show: false }, background: 'transparent' },
        plotOptions: { bar: { columnWidth: '42%', borderRadius: 8, borderRadiusApplication: 'end' } },
        dataLabels: { enabled: false },
        stroke: { show: false },
        xaxis: {
            categories,
            axisBorder: { show: false },
            axisTicks: { show: false },
            labels: { style: { colors: dark ? '#94A3B8' : '#475467', fontFamily: 'Outfit, sans-serif' } },
        },
        yaxis: {
            labels: {
                style: { colors: dark ? '#94A3B8' : '#475467', fontFamily: 'Outfit, sans-serif' },
                formatter: (val) => `$${Number(val).toLocaleString()}`,
            },
        },
        grid: { borderColor: dark ? '#1E2640' : '#F2F4F7', yaxis: { lines: { show: true } }, xaxis: { lines: { show: false } } },
        legend: { show: false },
        theme: { mode: dark ? 'dark' : 'light' },
        tooltip: { y: { formatter: (val) => `$${Number(val).toLocaleString(undefined, { minimumFractionDigits: 2 })}` } },
    });

    const chart = new ApexCharts(el, build(isDark()));
    chart.render();
    new MutationObserver(() => chart.updateOptions(build(isDark()))).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class'],
    });
}

/**
 * Renders a stock-market style OHLC candlestick chart using ApexCharts.
 */
function marketCandlestick(el) {
    const config = JSON.parse(el.dataset.config || '{}');
    const seriesData = config.data || [];

    const build = (dark) => ({
        series: [{ name: config.seriesName || 'LTJ Index', data: seriesData }],
        chart: {
            fontFamily: 'Outfit, sans-serif',
            type: 'candlestick',
            height: 280,
            toolbar: { show: false },
            background: 'transparent',
            zoom: { enabled: false },
        },
        plotOptions: {
            candlestick: {
                colors: {
                    upward: '#10B981',
                    downward: '#F43F5E',
                },
                wick: {
                    useFillColor: true,
                },
            },
        },
        xaxis: {
            type: 'category',
            axisBorder: { show: false },
            axisTicks: { show: false },
            labels: {
                rotate: 0,
                hideOverlappingLabels: true,
                style: { colors: dark ? '#94A3B8' : '#475467', fontFamily: 'Outfit, sans-serif', fontSize: '11px' },
            },
            crosshairs: {
                stroke: { color: dark ? '#C8A96E' : '#94A3B8', width: 1, dashArray: 4 },
            },
        },
        yaxis: {
            tooltip: { enabled: true },
            labels: {
                style: { colors: dark ? '#94A3B8' : '#475467', fontFamily: 'Outfit, sans-serif', fontSize: '11px' },
                formatter: (val) => `$${Number(val).toFixed(0)}`,
            },
        },
        grid: {
            borderColor: dark ? '#1E2640' : '#F2F4F7',
            strokeDashArray: 3,
            yaxis: { lines: { show: true } },
            xaxis: { lines: { show: false } },
        },
        theme: { mode: dark ? 'dark' : 'light' },
        tooltip: {
            shared: true,
            custom: ({ seriesIndex, dataPointIndex, w }) => {
                const ohlc = w.globals.initialSeries[seriesIndex].data[dataPointIndex];
                if (!ohlc) return '';
                const [open, high, low, close] = ohlc.y;
                const up = close >= open;
                const color = up ? '#10B981' : '#F43F5E';
                const diff = (close - open).toFixed(2);
                const sign = up ? '+' : '';
                return `
                    <div class="px-3 py-2 text-xs font-outfit">
                        <div class="font-semibold mb-1.5" style="color:${color}">${ohlc.x} &middot; ${sign}$${diff}</div>
                        <div class="grid grid-cols-2 gap-x-4 gap-y-0.5 tabular-nums">
                            <span class="opacity-70">Open:</span><span class="text-right font-medium">$${open.toFixed(2)}</span>
                            <span class="opacity-70">High:</span><span class="text-right font-medium">$${high.toFixed(2)}</span>
                            <span class="opacity-70">Low:</span><span class="text-right font-medium">$${low.toFixed(2)}</span>
                            <span class="opacity-70">Close:</span><span class="text-right font-semibold" style="color:${color}">$${close.toFixed(2)}</span>
                        </div>
                    </div>
                `;
            },
        },
    });

    const chart = new ApexCharts(el, build(isDark()));
    chart.render();
    new MutationObserver(() => chart.updateOptions(build(isDark()))).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class'],
    });
}

const charts = {
    'monthly-sales': monthlySales,
    'market-candlestick': marketCandlestick,
    'sales-donut': salesDonut,
    'revenue-area': revenueArea,
    'channel-radial': channelRadial,
};

/**
 * Renders a Donut / Pie chart for Sales by Category.
 */
function salesDonut(el) {
    const { labels = [], series = [], colors = ['#E5B84B', '#F43F5E', '#10B981', '#38BDF8', '#8B5CF6'] } = JSON.parse(el.dataset.config || '{}');

    const build = (dark) => ({
        series,
        labels,
        colors,
        chart: {
            fontFamily: 'Outfit, sans-serif',
            type: 'donut',
            height: 280,
            background: 'transparent',
        },
        stroke: {
            width: 2,
            colors: [dark ? '#111114' : '#ffffff'],
        },
        dataLabels: { enabled: false },
        legend: {
            position: 'bottom',
            fontFamily: 'Outfit, sans-serif',
            fontSize: '12px',
            labels: { colors: dark ? '#CBD5E1' : '#475467' },
            markers: { radius: 12 },
        },
        plotOptions: {
            pie: {
                donut: {
                    size: '68%',
                    labels: {
                        show: true,
                        name: { show: true, fontSize: '12px', color: dark ? '#94A3B8' : '#64748B' },
                        value: {
                            show: true,
                            fontSize: '20px',
                            fontWeight: 700,
                            color: dark ? '#FFFFFF' : '#0F172A',
                            formatter: (val) => `${val}%`,
                        },
                        total: {
                            show: true,
                            label: 'Total Share',
                            color: dark ? '#94A3B8' : '#64748B',
                            formatter: () => '100%',
                        },
                    },
                },
            },
        },
        theme: { mode: dark ? 'dark' : 'light' },
        tooltip: { y: { formatter: (val) => `${val}% of sales` } },
    });

    const chart = new ApexCharts(el, build(isDark()));
    chart.render();
    new MutationObserver(() => chart.updateOptions(build(isDark()))).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class'],
    });
}

/**
 * Renders a smooth glowing Area chart for Revenue vs Target.
 */
function revenueArea(el) {
    const { categories = [], series = [] } = JSON.parse(el.dataset.config || '{}');

    const build = (dark) => ({
        series,
        colors: ['#10B981', '#8B5CF6'],
        chart: {
            fontFamily: 'Outfit, sans-serif',
            type: 'area',
            height: 280,
            toolbar: { show: false },
            background: 'transparent',
            zoom: { enabled: false },
        },
        dataLabels: { enabled: false },
        stroke: { curve: 'smooth', width: 2.5 },
        fill: {
            type: 'gradient',
            gradient: {
                shadeIntensity: 1,
                opacityFrom: dark ? 0.4 : 0.3,
                opacityTo: 0.02,
                stops: [0, 95, 100],
            },
        },
        xaxis: {
            categories,
            axisBorder: { show: false },
            axisTicks: { show: false },
            labels: { style: { colors: dark ? '#94A3B8' : '#475467', fontFamily: 'Outfit, sans-serif', fontSize: '11px' } },
        },
        yaxis: {
            labels: {
                style: { colors: dark ? '#94A3B8' : '#475467', fontFamily: 'Outfit, sans-serif', fontSize: '11px' },
                formatter: (val) => `$${(val / 1000).toFixed(0)}k`,
            },
        },
        grid: { borderColor: dark ? '#1E2640' : '#F2F4F7', strokeDashArray: 3 },
        legend: {
            position: 'top',
            horizontalAlign: 'right',
            fontFamily: 'Outfit, sans-serif',
            fontSize: '12px',
            labels: { colors: dark ? '#CBD5E1' : '#475467' },
        },
        theme: { mode: dark ? 'dark' : 'light' },
        tooltip: { y: { formatter: (val) => `$${Number(val).toLocaleString()}` } },
    });

    const chart = new ApexCharts(el, build(isDark()));
    chart.render();
    new MutationObserver(() => chart.updateOptions(build(isDark()))).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class'],
    });
}

/**
 * Renders a multi-ring Radial Bar chart for Channel Performance.
 */
function channelRadial(el) {
    const { labels = [], series = [] } = JSON.parse(el.dataset.config || '{}');

    const build = (dark) => ({
        series,
        labels,
        colors: ['#E5B84B', '#F43F5E', '#38BDF8', '#10B981'],
        chart: {
            fontFamily: 'Outfit, sans-serif',
            type: 'radialBar',
            height: 280,
            background: 'transparent',
        },
        plotOptions: {
            radialBar: {
                hollow: { size: '30%' },
                track: {
                    background: dark ? 'rgba(255,255,255,0.06)' : '#F1F5F9',
                    strokeWidth: '95%',
                },
                dataLabels: {
                    name: { fontSize: '13px', color: dark ? '#94A3B8' : '#64748B' },
                    value: { fontSize: '18px', fontWeight: 700, color: dark ? '#FFFFFF' : '#0F172A' },
                    total: {
                        show: true,
                        label: 'Avg Goal',
                        color: dark ? '#94A3B8' : '#64748B',
                        formatter: (w) => {
                            const vals = w.globals.seriesTotals;
                            const avg = Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
                            return `${avg}%`;
                        },
                    },
                },
            },
        },
        legend: {
            show: true,
            position: 'bottom',
            fontFamily: 'Outfit, sans-serif',
            fontSize: '12px',
            labels: { colors: dark ? '#CBD5E1' : '#475467' },
        },
        stroke: { lineCap: 'round' },
        theme: { mode: dark ? 'dark' : 'light' },
    });

    const chart = new ApexCharts(el, build(isDark()));
    chart.render();
    new MutationObserver(() => chart.updateOptions(build(isDark()))).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class'],
    });
}

export function initCharts() {
    document.querySelectorAll('[data-admin-chart]').forEach((el) => charts[el.dataset.adminChart]?.(el));
}
