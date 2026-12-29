{{-- Icon-only table action. Renders a link when `href` is given, otherwise a button. --}}
@props(['label', 'href' => null, 'tone' => 'brand', 'type' => 'submit'])

@php
    $tones = [
        'brand' => 'hover:bg-brand-50 dark:hover:bg-brand-500/15 hover:text-brand-500 dark:hover:text-brand-400',
        'danger' => 'hover:bg-error-50 dark:hover:bg-error-500/15 hover:text-error-600 dark:hover:text-error-500',
        'success' => 'hover:bg-success-50 dark:hover:bg-success-500/15 hover:text-success-600 dark:hover:text-success-500',
    ];
    $attributes = $attributes->class(['inline-flex rounded-lg p-1.5 text-gray-500 dark:text-gray-400 transition cursor-pointer', $tones[$tone]])
        ->merge(['title' => $label, 'aria-label' => $label, 'data-tone' => $tone], false); // Blade already escaped interpolated labels.
@endphp

@if ($href)
    <a href="{{ $href }}" {{ $attributes }}>{{ $slot }}</a>
@else
    <button type="{{ $type }}" {{ $attributes }}>{{ $slot }}</button>
@endif
