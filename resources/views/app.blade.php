<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="scroll-smooth">
<head>
    @php($seo = $page['props']['seo'] ?? null)
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title inertia>{{ $seo['title'] ?? config('app.name', 'La Toya FAST') }}</title>
    @if (! empty($seo['description']))
        <meta data-inertia="description" name="description" content="{{ $seo['description'] }}">
    @endif
    <meta data-inertia="robots" name="robots" content="{{ $seo['robots'] ?? 'index, follow' }}">
    @if (! empty($seo['canonical']))
        <link data-inertia="canonical" rel="canonical" href="{{ $seo['canonical'] }}">
    @endif
    @if (! empty($seo['title']))
        <meta data-inertia="og:title" property="og:title" content="{{ $seo['title'] }}">
    @endif
    @if (! empty($seo['description']))
        <meta data-inertia="og:description" property="og:description" content="{{ $seo['description'] }}">
    @endif
    <meta data-inertia="og:type" property="og:type" content="{{ $seo['ogType'] ?? 'website' }}">
    @if (! empty($seo['canonical']))
        <meta data-inertia="og:url" property="og:url" content="{{ $seo['canonical'] }}">
    @endif
    <meta property="og:site_name" content="{{ config('app.name', 'La Toya FAST') }}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{{ $seo['title'] ?? config('app.name', 'La Toya FAST') }}">
    @if (! empty($seo['description']))
        <meta name="twitter:description" content="{{ $seo['description'] }}">
    @endif
    @foreach ($seo['jsonLd'] ?? [] as $schema)
        <script type="application/ld+json">{!! json_encode($schema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) !!}</script>
    @endforeach
    <link rel="preconnect" href="https://fonts.bunny.net">
    <link href="https://fonts.bunny.net/css?family=inter:300,400,500,600,700|jetbrains-mono:400,500|playfair-display:400,500,600,700,400i,500i" rel="stylesheet" />
    @routes
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    @inertiaHead
</head>
<body class="bg-[#070709] text-[#F5EFE6] antialiased selection:bg-[#D6B472]/30 selection:text-[#F5EFE6]">
    @inertia
</body>
</html>
