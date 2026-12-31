@extends('admin.layouts.app')

@section('title', 'Attributes')
@section('header', 'Product Attributes')

@section('content')
    <div class="space-y-4" x-data="{ showCreate: {{ $errors->any() ? 'true' : 'false' }} }">
        <!-- Top Summary & Action Bar -->
        <div class="flex flex-wrap items-center justify-between gap-4">
            <div>
                <p class="text-sm text-gray-500 dark:text-gray-400">
                    Define product variations (Size, Color, Volume) and link them to
                    <a href="{{ route('admin.categories.index') }}" class="ta-link underline">categories</a>.
                </p>
                <div class="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    <span class="ta-badge ta-badge-primary">
                        {{ $variantAttributes->count() }} {{ \Illuminate\Support\Str::plural('attribute', $variantAttributes->count()) }}
                    </span>
                    <span class="ta-badge ta-badge-success">
                        {{ $variantAttributes->where('status', 'active')->count() }} active
                    </span>
                    <span class="ta-badge ta-badge-gray">
                        {{ $variantAttributes->sum(fn ($a) => $a->values->count()) }} total values
                    </span>
                </div>
            </div>

            @can('attributes.create')
                <button type="button" @click="showCreate = !showCreate"
                    class="ta-btn ta-btn-primary">
                    <x-svg.plus class="size-4" />
                    <span x-text="showCreate ? 'Close Form' : 'New Attribute'">New Attribute</span>
                </button>
            @endcan
        </div>

        @if ($errors->any())
            <div class="rounded-xl border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-600 dark:border-error-500/30 dark:bg-error-500/15 dark:text-error-400" role="alert">
                <ul class="list-disc list-inside space-y-1">
                    @foreach ($errors->all() as $error)
                        <li>{{ $error }}</li>
                    @endforeach
                </ul>
            </div>
        @endif

        <!-- Create Attribute Card -->
        @can('attributes.create')
            <div x-show="showCreate" x-cloak x-transition class="ta-card">
                <div class="ta-card-header">
                    <h2 class="ta-card-title">Create New Attribute</h2>
                </div>
                <form method="POST" action="{{ route('admin.attributes.store') }}" class="ta-card-body">
                    @csrf
                    <input type="hidden" name="status" value="active">
                    <div class="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
                        <div class="sm:col-span-5">
                            <label class="ta-label">Attribute Name</label>
                            <input type="text" name="name" required maxlength="60" placeholder="e.g. Ring Size, Fabric, Volume"
                                class="ta-input">
                        </div>
                        <div class="sm:col-span-4">
                            <label class="ta-label">Input Type</label>
                            <select name="input_type" class="ta-input">
                                @foreach (\App\Modules\Commerce\Models\Attribute::INPUT_TYPES as $value => $text)
                                    <option value="{{ $value }}">{{ $text }}</option>
                                @endforeach
                            </select>
                        </div>
                        <div class="sm:col-span-3 flex items-end gap-3">
                            <div class="w-24">
                                <label class="ta-label">Order</label>
                                <input type="number" name="sort_order" min="0" value="0" class="ta-input">
                            </div>
                            <button type="submit" class="ta-btn ta-btn-primary h-11 flex-1">
                                <x-svg.check class="size-4" /> Save
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        @endcan

        <!-- Attribute Cards -->
        @forelse ($variantAttributes as $attribute)
            @php
                $isColor = $attribute->input_type === 'color';
                $typeLabel = \App\Modules\Commerce\Models\Attribute::INPUT_TYPES[$attribute->input_type] ?? ucfirst($attribute->input_type);
            @endphp
            <section class="ta-card overflow-hidden" x-data="{ editing: false }">
                <!-- Card Header -->
                <div class="ta-card-header bg-gray-50/60 dark:bg-white/[0.02]">
                    <div class="flex flex-wrap items-center gap-3">
                        <span class="flex size-10 shrink-0 items-center justify-center rounded-xl {{ $isColor ? 'bg-rose-500/15 text-rose-500' : 'bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400' }}">
                            @if ($isColor)
                                <svg class="size-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M4.098 19.902a3.75 3.75 0 005.304 0l6.401-6.402M6.75 21A3.75 3.75 0 013 17.25V4.125C3 3.504 3.504 3 4.125 3h5.25c.621 0 1.125.504 1.125 1.125v4.072M6.75 21a3.75 3.75 0 003.75-3.75V8.197M6.75 21h13.125c.621 0 1.125-.504 1.125-1.125v-5.25c0-.621-.504-1.125-1.125-1.125h-4.072M10.5 8.197l2.88-2.88c.438-.439 1.15-.439 1.59 0l3.712 3.713c.44.44.44 1.152 0 1.59l-2.879 2.88M6.75 17.25h.008v.008H6.75v-.008z" />
                                </svg>
                            @else
                                <x-svg.aspect-square class="size-5" />
                            @endif
                        </span>

                        <div>
                            <div class="flex flex-wrap items-center gap-2">
                                <h2 class="text-base font-semibold text-gray-800 dark:text-white/90">{{ $attribute->name }}</h2>
                                <span class="ta-badge ta-badge-info">{{ $typeLabel }}</span>
                                <span class="ta-badge {{ $attribute->status === 'active' ? 'ta-badge-success' : 'ta-badge-gray' }}">
                                    {{ $attribute->status }}
                                </span>
                                <span class="text-xs text-gray-400 dark:text-gray-500">#{{ $attribute->sort_order }}</span>
                            </div>
                            <div class="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                                <span>Categories:</span>
                                @forelse ($attribute->categories as $cat)
                                    <span class="rounded-md border border-gray-200 bg-white px-2 py-0.5 text-[11px] font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
                                        {{ $cat->name }}
                                    </span>
                                @empty
                                    <span class="italic text-gray-400">none linked yet</span>
                                @endforelse
                            </div>
                        </div>
                    </div>

                    <div class="flex items-center gap-2">
                        @can('attributes.update')
                            <button type="button" @click="editing = !editing"
                                class="ta-btn ta-btn-sm ta-btn-outline">
                                <x-svg.pencil class="size-3.5" />
                                <span x-text="editing ? 'Cancel' : 'Edit Attribute'">Edit Attribute</span>
                            </button>
                        @endcan
                        @can('attributes.delete')
                            <form method="POST" action="{{ route('admin.attributes.destroy', $attribute) }}"
                                data-confirm="Delete {{ $attribute->name }} and all its values?">
                                @csrf
                                @method('DELETE')
                                <x-ui.icon-action tone="danger" label="Delete {{ $attribute->name }}">
                                    <x-svg.trash-bin class="size-4" />
                                </x-ui.icon-action>
                            </form>
                        @endcan
                    </div>
                </div>

                <!-- Collapsible Attribute Edit Bar -->
                @can('attributes.update')
                    <div x-show="editing" x-cloak x-transition
                        class="border-b border-gray-200 bg-brand-50/40 px-5 py-4 dark:border-gray-800 dark:bg-brand-500/[0.04]">
                        <form method="POST" action="{{ route('admin.attributes.update', $attribute) }}"
                            class="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
                            @csrf
                            @method('PUT')
                            <div class="sm:col-span-4">
                                <label class="ta-label">Attribute Name</label>
                                <input type="text" name="name" required maxlength="60" value="{{ $attribute->name }}" class="ta-input ta-input-sm">
                            </div>
                            <div class="sm:col-span-3">
                                <label class="ta-label">Input Type</label>
                                <select name="input_type" class="ta-input ta-input-sm">
                                    @foreach (\App\Modules\Commerce\Models\Attribute::INPUT_TYPES as $value => $text)
                                        <option value="{{ $value }}" @selected($attribute->input_type === $value)>{{ $text }}</option>
                                    @endforeach
                                </select>
                            </div>
                            <div class="sm:col-span-2">
                                <label class="ta-label">Sort Order</label>
                                <input type="number" name="sort_order" min="0" value="{{ $attribute->sort_order }}" class="ta-input ta-input-sm">
                            </div>
                            <div class="sm:col-span-2">
                                <label class="ta-label">Status</label>
                                <select name="status" class="ta-input ta-input-sm">
                                    <option value="active" @selected($attribute->status === 'active')>Active</option>
                                    <option value="inactive" @selected($attribute->status === 'inactive')>Inactive</option>
                                </select>
                            </div>
                            <div class="sm:col-span-1 flex justify-end">
                                <button type="submit" class="ta-btn ta-btn-sm ta-btn-success w-full">
                                    <x-svg.check class="size-4" /> Save
                                </button>
                            </div>
                        </form>
                    </div>
                @endcan

                <!-- Values Table -->
                <div class="ta-table-wrap">
                    <table class="ta-table">
                        <thead>
                            <tr>
                                @if ($isColor)
                                    <th class="w-20">Swatch</th>
                                @endif
                                <th>Value</th>
                                <th class="w-24">Order</th>
                                <th class="w-32">Status</th>
                                <th class="w-28">Usage</th>
                                <th class="w-24 text-end">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            @forelse ($attribute->values as $value)
                                @php $formId = 'attr-val-' . $value->id; @endphp
                                <tr>
                                    @if ($isColor)
                                        <td class="py-2.5!">
                                            <form id="{{ $formId }}" method="POST" action="{{ route('admin.attributes.values.update', [$attribute, $value]) }}" class="hidden">
                                                @csrf
                                                @method('PUT')
                                            </form>
                                            <div class="flex items-center gap-2">
                                                <input type="color" name="hex_code" form="{{ $formId }}" value="{{ $value->hex_code ?? '#000000' }}"
                                                    aria-label="Color code"
                                                    class="h-9 w-11 cursor-pointer rounded-lg border border-gray-300 bg-transparent p-0.5 dark:border-gray-700">
                                            </div>
                                        </td>
                                    @endif

                                    <td class="py-2.5!">
                                        @if (! $isColor)
                                            <form id="{{ $formId }}" method="POST" action="{{ route('admin.attributes.values.update', [$attribute, $value]) }}" class="hidden">
                                                @csrf
                                                @method('PUT')
                                            </form>
                                        @endif
                                        <input type="text" name="value" form="{{ $formId }}" required maxlength="50"
                                            value="{{ $value->value }}" aria-label="Value"
                                            class="ta-input ta-input-sm w-full font-medium">
                                    </td>

                                    <td class="py-2.5!">
                                        <input type="number" name="sort_order" form="{{ $formId }}" min="0"
                                            value="{{ $value->sort_order }}" aria-label="Sort order"
                                            class="ta-input ta-input-sm w-20">
                                    </td>

                                    <td class="py-2.5!">
                                        <select name="status" form="{{ $formId }}" aria-label="Status" class="ta-input ta-input-sm w-28">
                                            <option value="active" @selected($value->status === 'active')>Active</option>
                                            <option value="inactive" @selected($value->status === 'inactive')>Inactive</option>
                                        </select>
                                    </td>

                                    <td class="py-2.5!">
                                        <span class="ta-badge {{ $value->variants_count > 0 ? 'ta-badge-primary' : 'ta-badge-gray' }}">
                                            {{ $value->variants_count }} {{ \Illuminate\Support\Str::plural('variant', $value->variants_count) }}
                                        </span>
                                    </td>

                                    <td class="py-2.5! text-end">
                                        <div class="inline-flex items-center justify-end gap-1.5">
                                            @can('attributes.update')
                                                <x-ui.icon-action form="{{ $formId }}" label="Save {{ $value->value }}" tone="success">
                                                    <x-svg.check class="size-4" />
                                                </x-ui.icon-action>
                                            @endcan
                                            @can('attributes.delete')
                                                <form method="POST" action="{{ route('admin.attributes.values.destroy', [$attribute, $value]) }}"
                                                    data-confirm="Delete {{ $value->value }}?">
                                                    @csrf
                                                    @method('DELETE')
                                                    <x-ui.icon-action label="{{ $value->variants_count > 0 ? 'In use, set to Inactive instead' : 'Delete '.$value->value }}"
                                                        tone="danger" :disabled="$value->variants_count > 0"
                                                        class="disabled:opacity-30 disabled:cursor-not-allowed">
                                                        <x-svg.trash-bin class="size-4" />
                                                    </x-ui.icon-action>
                                                </form>
                                            @endcan
                                        </div>
                                    </td>
                                </tr>
                            @empty
                                <tr>
                                    <td colspan="{{ $isColor ? 6 : 5 }}" class="py-6 text-center text-sm text-gray-500 dark:text-gray-400">
                                        No values added yet. Add the first value below.
                                    </td>
                                </tr>
                            @endforelse
                        </tbody>
                    </table>
                </div>

                <!-- Card Footer: Quick Add Value -->
                @can('attributes.create')
                    <div class="ta-card-footer justify-start bg-gray-50/70 dark:bg-white/[0.02]">
                        <form method="POST" action="{{ route('admin.attributes.values.store', $attribute) }}"
                            class="flex w-full flex-wrap items-center gap-2.5">
                            @csrf
                            <input type="hidden" name="status" value="active">
                            <span class="text-xs font-semibold uppercase tracking-wider text-gray-400 dark:text-gray-500 me-1">
                                Add Value:
                            </span>
                            @if ($isColor)
                                <input type="color" name="hex_code" value="#000000" aria-label="Color code"
                                    class="h-9 w-11 cursor-pointer rounded-lg border border-gray-300 bg-transparent p-0.5 dark:border-gray-700">
                            @endif
                            <input type="text" name="value" required maxlength="50"
                                placeholder="New {{ strtolower($attribute->name) }} value..."
                                aria-label="New value for {{ $attribute->name }}"
                                class="ta-input ta-input-sm w-48 sm:w-56">
                            <input type="number" name="sort_order" min="0"
                                value="{{ ($attribute->values->max('sort_order') ?? 0) + 1 }}"
                                aria-label="Sort order" title="Sort order"
                                class="ta-input ta-input-sm w-20">
                            <button type="submit" class="ta-btn ta-btn-sm ta-btn-primary">
                                <x-svg.plus class="size-4" /> Add Value
                            </button>
                        </form>
                    </div>
                @endcan
            </section>
        @empty
            <div class="ta-card ta-empty">
                No attributes yet. Click <strong>New Attribute</strong> above to create your first product attribute.
            </div>
        @endforelse
    </div>
@endsection
