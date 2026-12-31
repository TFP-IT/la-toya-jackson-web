<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    @php($seo = $page['props']['seo'] ?? null)
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title inertia>{{ $seo['title'] ?? 'La Toya Jackson' }}</title>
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
    <meta property="og:site_name" content="La Toya Jackson">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{{ $seo['title'] ?? 'La Toya Jackson' }}">
    @if (! empty($seo['description']))
        <meta name="twitter:description" content="{{ $seo['description'] }}">
    @endif
    @foreach ($seo['jsonLd'] ?? [] as $schema)
        <script type="application/ld+json">{!! json_encode($schema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) !!}</script>
    @endforeach
    @routes
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.jsx'])
    @inertiaHead
</head>
<body class="antialiased selection:bg-cobalt selection:text-white">
    @inertia
</body>
</html>
