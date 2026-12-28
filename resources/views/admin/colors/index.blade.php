@extends('admin.layouts.app')

@section('title', 'Colors')
@section('header', 'Colors')

@section('content')
    <div class="space-y-6"
         x-data="{
            open: {{ $errors->any() ? 'true' : 'false' }},
            editId: {{ old('_edit_id') ? (int) old('_edit_id') : 'null' }},
            action: '{{ old('_edit_id') ? route('admin.colors.update', (int) old('_edit_id')) : route('admin.colors.store') }}',
            name: @js(old('name', '')),
            hex: @js(old('hex_code', '#000000')),
            status: '{{ old('status', 'active') }}',
            addNew() {
                this.editId = null; this.action = '{{ route('admin.colors.store') }}';
                this.name = ''; this.hex = '#000000'; this.status = 'active'; this.open = true;
            },
            edit(r) {
                this.editId = r.id; this.action = r.url;
                this.name = r.name; this.hex = r.hex_code; this.status = r.status; this.open = true;
            }
         }"
         @keydown.escape.window="open = false">

        <div class="flex flex-wrap items-center justify-between gap-3">
            <p class="text-sm text-gray-500 dark:text-gray-400">
                {{ $colors->count() }} {{ \Illuminate\Support\Str::plural('color', $colors->count()) }},
                {{ $colors->where('status', 'active')->count() }} active.
            </p>
            @can('colors.create')
                <button type="button" @click="addNew()"
                        class="rounded-xl bg-brand-500 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-brand-600 transition cursor-pointer">
                    + Add color
                </button>
            @endcan
        </div>

        @canany(['colors.create', 'colors.update'])
        <div x-show="open" x-cloak
             class="fixed inset-0 z-99999 flex items-start justify-center overflow-y-auto overscroll-contain p-4 sm:p-8"
             role="dialog" aria-modal="true" aria-labelledby="color-modal-title">
            <div x-show="open" x-transition.opacity @click="open = false" class="fixed inset-0 bg-gray-400/50 dark:bg-black/60"></div>

            <section x-show="open" x-transition:enter="transition ease-out duration-200"
                     x-transition:enter-start="opacity-0 translate-y-4 scale-[0.98]"
                     x-transition:enter-end="opacity-100 translate-y-0 scale-100"
                     class="relative my-auto w-full max-w-md rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-white/3 shadow-2xl">
                <header class="flex items-center justify-between gap-2 px-6 py-4 border-b border-gray-200 dark:border-gray-800">
                    <h2 id="color-modal-title" class="text-base font-semibold text-gray-800 dark:text-white/90" x-text="editId ? 'Edit color' : 'New color'">New color</h2>
                    <button type="button" @click="open = false" aria-label="Close"
                            class="rounded-lg p-1.5 text-gray-500 dark:text-gray-400 hover:bg-gray-100 hover:dark:bg-white/5 hover:text-gray-800 hover:dark:text-white/90 transition cursor-pointer">
                        <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
                    </button>
                </header>

                <form method="POST" :action="action" class="p-5">
                    @csrf
                    <template x-if="editId">
                        <div>
                            <input type="hidden" name="_method" value="PUT">
                            <input type="hidden" name="_edit_id" :value="editId">
                        </div>
                    </template>

                    <div class="space-y-4 min-w-0">
                        <div>
                            <label class="block text-sm text-gray-700 dark:text-gray-300 mb-1.5">Color name</label>
                            <input type="text" name="name" required maxlength="50" x-model="name" placeholder="e.g. Midnight Black" class="w-full rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 px-3 py-2.5 text-sm text-gray-800 dark:text-white/90 placeholder:text-gray-400 placeholder:dark:text-gray-500 focus:border-brand-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20">
                        </div>
                        <div>
                            <label class="block text-sm text-gray-700 dark:text-gray-300 mb-1.5">Color code</label>
                            <div class="flex items-center gap-3">
                                <input type="color" x-model="hex" aria-label="Pick color" class="h-10 w-16 flex-shrink-0 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 p-1 cursor-pointer">
                                <input type="text" name="hex_code" x-model="hex" required maxlength="7" pattern="#[0-9a-fA-F]{6}" placeholder="#646462" spellcheck="false" autocomplete="off"
                                       @input="hex = '#' + $event.target.value.replace(/[^0-9a-fA-F]/g, '').slice(0, 6)"
                                       class="w-full rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 px-3 py-2.5 font-mono text-sm text-gray-800 dark:text-white/90 placeholder:text-gray-400 placeholder:dark:text-gray-500 focus:border-brand-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20">
                            </div>
                        </div>
                        <div class="flex flex-wrap items-end justify-between gap-4">
                            <fieldset>
                                <legend class="text-sm text-gray-700 dark:text-gray-300 mb-2">Status</legend>
                                <div class="inline-flex rounded-xl bg-gray-50 dark:bg-gray-900 p-1 border border-gray-200 dark:border-gray-800" role="radiogroup">
                                    <label class="cursor-pointer">
                                        <input type="radio" name="status" value="active" x-model="status" class="sr-only peer">
                                        <span class="block rounded-lg px-4 py-1.5 text-sm text-gray-500 dark:text-gray-400 transition peer-checked:bg-success-50 peer-checked:dark:bg-success-500/15 peer-checked:text-success-600 peer-checked:dark:text-success-500 peer-checked:font-semibold">Active</span>
                                    </label>
                                    <label class="cursor-pointer">
                                        <input type="radio" name="status" value="inactive" x-model="status" class="sr-only peer">
                                        <span class="block rounded-lg px-4 py-1.5 text-sm text-gray-500 dark:text-gray-400 transition peer-checked:bg-gray-200 peer-checked:dark:bg-gray-700 peer-checked:text-gray-800 peer-checked:dark:text-white/90 peer-checked:font-semibold">Inactive</span>
                                    </label>
                                </div>
                            </fieldset>
                            <button type="submit"
                                    class="rounded-xl bg-brand-500 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-600 transition cursor-pointer" x-text="editId ? 'Save changes' : 'Add color'">Add color</button>
                        </div>

                        @if ($errors->any())
                            <ul class="rounded-lg border border-error-200 dark:border-error-500/30 bg-error-50 dark:bg-error-500/15 px-4 py-3 text-sm text-error-600 dark:text-error-500 space-y-1" role="alert">
                                @foreach ($errors->all() as $error)
                                    <li>{{ $error }}</li>
                                @endforeach
                            </ul>
                        @endif
                    </div>
                </form>
            </section>
        </div>
        @endcanany

        <div class="rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-white/3 overflow-hidden">
            <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                    <thead class="bg-gray-50 dark:bg-white/3 text-xs uppercase text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-800">
                        <tr>
                            <th class="px-5 py-3.5">Color</th>
                            <th class="px-5 py-3.5">Code</th>
                            <th class="px-5 py-3.5">Variants</th>
                            <th class="px-5 py-3.5">Status</th>
                            <th class="px-5 py-3.5">Created</th>
                            <th class="px-5 py-3.5"><span class="sr-only">Actions</span></th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-200 dark:divide-gray-800">
                        @forelse ($colors as $color)
                            <tr class="{{ $color->status === 'inactive' ? 'opacity-70' : '' }}">
                                <td class="px-5 py-3.5">
                                    <div class="flex items-center gap-3">
                                        <span class="h-10 w-10 flex-shrink-0 rounded-lg border border-gray-300 dark:border-gray-700" style="background-color: {{ $color->hex_code }}"></span>
                                        <p class="font-medium text-gray-800 dark:text-white/90">{{ $color->name }}</p>
                                    </div>
                                </td>
                                <td class="px-5 py-3.5 font-mono text-xs text-gray-500 dark:text-gray-400">{{ $color->hex_code }}</td>
                                <td class="px-5 py-3.5 text-gray-700 dark:text-gray-300">{{ $color->variants_count }}</td>
                                <td class="px-5 py-3.5">
                                    @can('colors.update')
                                        <form method="POST" action="{{ route('admin.colors.updateStatus', $color) }}">
                                            @csrf
                                            @method('PATCH')
                                            <input type="hidden" name="status" value="{{ $color->status === 'active' ? 'inactive' : 'active' }}">
                                            <button type="submit" title="Change to {{ $color->status === 'active' ? 'inactive' : 'active' }}"
                                                    class="rounded-full px-3 py-1 text-xs font-medium capitalize transition cursor-pointer {{ $color->status === 'active' ? 'bg-success-50 dark:bg-success-500/15 text-success-600 dark:text-success-500' : 'bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-gray-400 hover:bg-gray-200 hover:dark:bg-gray-700' }}">{{ $color->status }}</button>
                                        </form>
                                    @else
                                        <span class="inline-block rounded-full px-3 py-1 text-xs font-medium capitalize {{ $color->status === 'active' ? 'bg-success-50 dark:bg-success-500/15 text-success-600 dark:text-success-500' : 'bg-gray-100 dark:bg-white/5 text-gray-500 dark:text-gray-400' }}">{{ $color->status }}</span>
                                    @endcan
                                </td>
                                <td class="px-5 py-3.5 text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">{{ $color->created_at->format('M d, Y') }}</td>
                                <td class="px-5 py-3.5 text-right whitespace-nowrap">
                                    <div class="inline-flex items-center gap-1">
                                    @can('colors.update')
                                        <button type="button" aria-label="Edit {{ $color->name }}" title="Edit"
                                                @click="edit(@js(["id" => $color->id, "name" => $color->name, "hex_code" => $color->hex_code, "status" => $color->status, "url" => route("admin.colors.update", $color)]))"
                                                class="rounded-lg p-1.5 text-gray-500 dark:text-gray-400 hover:bg-brand-50 hover:dark:bg-brand-500/15 hover:text-brand-500 hover:dark:text-brand-400 transition cursor-pointer">
                                            <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"/></svg>
                                        </button>
                                    @endcan
                                    @can('colors.delete')
                                        <form method="POST" action="{{ route('admin.colors.destroy', $color) }}" data-confirm="Delete {{ $color->name }}? Variants using it will have no color.">
                                            @csrf
                                            @method('DELETE')
                                            <button type="submit" aria-label="Delete {{ $color->name }}" title="Delete"
                                                    class="rounded-lg p-1.5 text-gray-500 dark:text-gray-400 hover:bg-error-50 hover:dark:bg-error-500/15 hover:text-error-600 hover:dark:text-error-500 transition cursor-pointer">
                                                <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"/></svg>
                                            </button>
                                        </form>
                                    @endcan
                                    </div>
                                </td>
                            </tr>
                        @empty
                            <tr>
                                <td colspan="6" class="px-6 py-14 text-center">
                                    <p class="text-base font-medium text-gray-800 dark:text-white/90">No colors yet</p>
                                    @can('colors.create')
                                        <button type="button" @click="addNew()" class="mt-4 rounded-xl bg-brand-500 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-600 transition cursor-pointer">Add color</button>
                                    @endcan
                                </td>
                            </tr>
                        @endforelse
                    </tbody>
                </table>
            </div>
        </div>
    </div>
@endsection
