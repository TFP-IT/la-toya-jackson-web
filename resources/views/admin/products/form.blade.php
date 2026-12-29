@extends('admin.layouts.app')

@section('title', $product->exists ? 'Edit Product' : 'New Product')
@section('header', $product->exists ? 'Edit Product' : 'Add New Product')

@php
    $input = 'w-full rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 px-3 py-2.5 text-sm text-gray-800 dark:text-white/90 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20';
    $label = 'block text-xs text-gray-500 dark:text-gray-400 mb-1';
    $card = 'rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-white/3 p-6';
    $cardTitle = 'text-sm font-semibold text-gray-800 dark:text-white/90 mb-4 pb-3 border-b border-dashed border-gray-200 dark:border-gray-800';
    $check = 'rounded border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900';
    $isEdit = $product->exists;
    $savedVariants = $isEdit
        ? $product->variants->filter(fn ($v) => $v->size_id || $v->color_id)->map->only(['size_id', 'color_id', 'sku', 'price_adjustment', 'stock_qty'])
        : collect();
    $savedTags = implode(',', $product->tags ?? []);
    $oldVariants = collect(session()->hasOldInput() ? old('variants', []) : $savedVariants)->values()->map(fn ($v) => [
        'size_id' => $v['size_id'] ?? '',
        'color_id' => $v['color_id'] ?? '',
        'sku' => $v['sku'] ?? '',
        'price_adjustment' => $v['price_adjustment'] ?? 0,
        'stock_qty' => $v['stock_qty'] ?? 0,
    ])->all();
@endphp

@section('content')
    <form method="POST" action="{{ $isEdit ? route('admin.products.update', $product) : route('admin.products.store') }}" enctype="multipart/form-data" class="space-y-6"
          x-data="productForm({
              sizes: @js($sizes),
              colors: @js($colors),
              variants: @js($oldVariants),
              colorImages: @js((object) $product->color_image_urls),
              tags: @js(array_values(array_filter(array_map('trim', explode(',', (string) old('tags', $savedTags)))))),
              name: @js(old('name', $product->name)),
              sku: @js(old('sku', $product->sku)),
              discountType: @js(old('discount_type', $product->discount_type ?? 'percent')),
              stock: @js((int) old('stock_qty', $product->stock_qty ?? 50)),
              basePrice: @js((float) old('base_price', $product->base_price ?? 0)),
              discount: @js((float) old('discount', $product->discount ?? 0)),
              exchangeable: @js((bool) old('is_exchangeable', $product->is_exchangeable ?? true)),
          })">
        @csrf
        @if ($isEdit)
            @method('PUT')
        @endif
        {{-- Pressing Enter uses the first submit button: this one leaves the publish state alone. --}}
        <button type="submit" class="sr-only" tabindex="-1" aria-hidden="true">Save</button>

        @if ($errors->any())
            <ul class="rounded-lg border border-error-200 dark:border-error-500/30 bg-error-50 dark:bg-error-500/15 px-4 py-3 text-sm text-error-600 dark:text-error-500 space-y-1" role="alert">
                @foreach ($errors->all() as $error)
                    <li>{{ $error }}</li>
                @endforeach
            </ul>
        @endif

        {{-- Product information --}}
        <section class="{{ $card }}">
            <h2 class="{{ $cardTitle }}">Product Information</h2>
            <div class="grid md:grid-cols-3 gap-4">
                <div class="md:col-span-2">
                    <label class="{{ $label }}" for="name">Product Name *</label>
                    <input id="name" type="text" name="name" required x-model="name" @input="suggestSku()" class="{{ $input }}">
                </div>
                <div>
                    <label class="{{ $label }}" for="sku">SKU *</label>
                    <input id="sku" type="text" name="sku" required x-model="sku" @input="skuTouched = true" placeholder="LTJ-FAST-005" class="{{ $input }}">
                </div>
                <div>
                    <label class="{{ $label }}" for="collection_id">Collection</label>
                    <select id="collection_id" name="collection_id" class="{{ $input }}">
                        <option value="">— None —</option>
                        @foreach ($collections as $collection)
                            <option value="{{ $collection->id }}" @selected(old('collection_id', $product->collection_id) == $collection->id)>{{ $collection->name }}</option>
                        @endforeach
                    </select>
                </div>
                <div>
                    <label class="{{ $label }}" for="category_id">Category</label>
                    <select id="category_id" name="category_id" class="{{ $input }}">
                        <option value="">— None —</option>
                        @foreach ($categories as $category)
                            <option value="{{ $category->id }}" @selected(old('category_id', $product->category_id) == $category->id)>{{ $category->full_name }}</option>
                        @endforeach
                    </select>
                </div>
                <div>
                    <label class="{{ $label }}" for="brand_id">Brand</label>
                    <select id="brand_id" name="brand_id" class="{{ $input }}">
                        <option value="">— None —</option>
                        @foreach ($brands as $brand)
                            <option value="{{ $brand->id }}" @selected(old('brand_id', $product->brand_id) == $brand->id)>{{ $brand->name }}</option>
                        @endforeach
                    </select>
                </div>
                <div>
                    <label class="{{ $label }}" for="tier">Tier *</label>
                    <select id="tier" name="tier" class="{{ $input }}">
                        <option value="fast" @selected(old('tier', $product->tier) === 'fast')>FAST</option>
                        <option value="prestige" @selected(old('tier', $product->tier) === 'prestige')>PRESTIGE</option>
                    </select>
                </div>
                <div class="md:col-span-2">
                    <label class="{{ $label }}">Tags <span class="text-gray-400">(type and press Enter)</span></label>
                    <div class="flex flex-wrap items-center gap-2 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 px-2 py-1.5">
                        <template x-for="(tag, i) in tags" :key="tag">
                            <span class="inline-flex items-center gap-1 rounded-full bg-brand-50 dark:bg-brand-500/15 text-brand-500 dark:text-brand-400 px-2.5 py-0.5 text-xs">
                                <span x-text="tag"></span>
                                <button type="button" @click="tags.splice(i, 1)" class="cursor-pointer" aria-label="Remove tag">&times;</button>
                            </span>
                        </template>
                        <input type="text" x-model="tagDraft" @keydown.enter.prevent="addTag()" @keydown.comma.prevent="addTag()" @blur="addTag()"
                               placeholder="Add tag" class="flex-1 min-w-24 bg-transparent px-1 py-1 text-sm text-gray-800 dark:text-white/90 focus:outline-none">
                    </div>
                    <input type="hidden" name="tags" :value="tags.join(',')">
                </div>
                <div class="md:col-span-3">
                    <label class="{{ $label }}" for="description">Description</label>
                    <textarea id="description" name="description" rows="5" class="{{ $input }}">{{ old('description', $product->description) }}</textarea>
                </div>
            </div>
        </section>

        {{-- Fit & fabric --}}
        <section class="{{ $card }}">
            <h2 class="{{ $cardTitle }}">Fit, Fabric &amp; Care</h2>
            <div class="grid md:grid-cols-3 gap-4">
                <div>
                    <label class="{{ $label }}" for="gender">Gender</label>
                    <select id="gender" name="gender" class="{{ $input }}">
                        <option value="">— Select —</option>
                        @foreach (\App\Modules\Commerce\Models\Product::GENDERS as $value => $text)
                            <option value="{{ $value }}" @selected(old('gender', $product->gender) === $value)>{{ $text }}</option>
                        @endforeach
                    </select>
                </div>
                <div>
                    <label class="{{ $label }}" for="fit">Fit</label>
                    <select id="fit" name="fit" class="{{ $input }}">
                        <option value="">— Select —</option>
                        @foreach (\App\Modules\Commerce\Models\Product::FITS as $value => $text)
                            <option value="{{ $value }}" @selected(old('fit', $product->fit) === $value)>{{ $text }}</option>
                        @endforeach
                    </select>
                </div>
                <div>
                    <label class="{{ $label }}" for="country_of_origin">Made In</label>
                    <input id="country_of_origin" type="text" name="country_of_origin" maxlength="100" value="{{ old('country_of_origin', $product->country_of_origin) }}" placeholder="Italy" class="{{ $input }}">
                </div>
                <div class="md:col-span-3">
                    <label class="{{ $label }}" for="fabric">Fabric / Material</label>
                    <input id="fabric" type="text" name="fabric" maxlength="255" value="{{ old('fabric', $product->fabric) }}" placeholder="70% linen, 30% organic cotton" class="{{ $input }}">
                </div>
                <div class="md:col-span-3">
                    <label class="{{ $label }}" for="care_instructions">Care Instructions</label>
                    <textarea id="care_instructions" name="care_instructions" rows="3" maxlength="2000" placeholder="Machine wash cold. Do not bleach. Iron on low." class="{{ $input }}">{{ old('care_instructions', $product->care_instructions) }}</textarea>
                </div>
                <div class="md:col-span-3">
                    <label class="{{ $label }}" for="model_info">Model Info</label>
                    <input id="model_info" type="text" name="model_info" maxlength="255" value="{{ old('model_info', $product->model_info) }}" placeholder="Model is 5'9&quot; and wears size M" class="{{ $input }}">
                </div>
                <div class="md:col-span-3">
                    <label class="{{ $label }}" for="size_chart">Size Chart Image (max 2 MB)</label>
                    <input id="size_chart" type="file" name="size_chart" accept="image/jpeg,image/png,image/webp" class="{{ $input }}">
                    @if ($product->size_chart_url)
                        <div class="mt-3 flex items-end gap-4">
                            <img src="{{ $product->size_chart_url }}" alt="Current size chart" class="h-32 rounded-lg border border-gray-200 dark:border-gray-800">
                            <label class="inline-flex items-center gap-1.5 text-xs text-gray-700 dark:text-gray-300">
                                <input type="checkbox" name="remove_size_chart" value="1" @checked(old('remove_size_chart')) class="{{ $check }}"> Remove
                            </label>
                        </div>
                    @endif
                </div>
            </div>
        </section>

        {{-- Media --}}
        <section class="{{ $card }}">
            <h2 class="{{ $cardTitle }}">Product Files &amp; Media</h2>
            <div class="grid md:grid-cols-2 gap-6">
                <div>
                    <label class="{{ $label }}" for="thumbnail">Thumbnail (800×800 recommended, max 2 MB)</label>
                    <input id="thumbnail" type="file" name="thumbnail" accept="image/jpeg,image/png,image/webp" @change="thumb = previewOne($event)" class="{{ $input }}">
                    <img x-show="thumb" :src="thumb" alt="Thumbnail preview" class="mt-3 h-32 w-32 rounded-xl object-cover border border-gray-200 dark:border-gray-800">
                </div>
                <div>
                    <label class="{{ $label }}" for="gallery">Gallery Images (up to 8)</label>
                    <input id="gallery" type="file" name="gallery[]" multiple accept="image/jpeg,image/png,image/webp" @change="gallery = previewMany($event)" class="{{ $input }}">
                    <div class="mt-3 flex flex-wrap gap-2">
                        <template x-for="src in gallery" :key="src">
                            <img :src="src" alt="Gallery preview" class="h-20 w-20 rounded-lg object-cover border border-gray-200 dark:border-gray-800">
                        </template>
                    </div>
                </div>
                @if ($product->thumbnail_path || $product->gallery)
                    <div class="md:col-span-2 space-y-3">
                        <p class="{{ $label }}">Current images <span class="text-gray-400">(tick to remove on save; a new thumbnail replaces the old one)</span></p>
                        <div class="flex flex-wrap gap-4">
                            @if ($product->thumbnail_path)
                                <label class="text-xs text-gray-700 dark:text-gray-300">
                                    <img src="{{ asset('storage/'.$product->thumbnail_path) }}" alt="Current thumbnail" class="h-24 w-24 rounded-lg object-cover border-2 border-brand-500">
                                    <span class="mt-1 flex items-center gap-1.5"><input type="checkbox" name="remove_thumbnail" value="1" @checked(old('remove_thumbnail')) class="{{ $check }}"> Thumbnail</span>
                                </label>
                            @endif
                            @foreach ($product->gallery ?? [] as $path)
                                <label class="text-xs text-gray-700 dark:text-gray-300">
                                    <img src="{{ asset('storage/'.$path) }}" alt="Gallery image {{ $loop->iteration }}" class="h-24 w-24 rounded-lg object-cover border border-gray-200 dark:border-gray-800">
                                    <span class="mt-1 flex items-center gap-1.5"><input type="checkbox" name="remove_gallery[]" value="{{ $path }}" @checked(in_array($path, old('remove_gallery', []), true)) class="{{ $check }}"> Gallery {{ $loop->iteration }}</span>
                                </label>
                            @endforeach
                        </div>
                    </div>
                @endif
            </div>
        </section>

        {{-- Price & stock --}}
        <section class="{{ $card }}">
            <h2 class="{{ $cardTitle }}">Price &amp; Stock</h2>
            <div class="grid md:grid-cols-3 gap-4">
                <div>
                    <label class="{{ $label }}" for="base_price">Base Price ($) *</label>
                    <input id="base_price" type="number" step="0.01" min="0" name="base_price" required x-model.number="basePrice" class="{{ $input }}">
                </div>
                <div>
                    <label class="{{ $label }}" for="discount">Discount</label>
                    <input id="discount" type="number" step="0.01" min="0" name="discount" x-model.number="discount" class="{{ $input }}">
                </div>
                <div>
                    <label class="{{ $label }}" for="discount_type">Discount Type</label>
                    <select id="discount_type" name="discount_type" x-model="discountType" class="{{ $input }}">
                        <option value="percent">Percent (%)</option>
                        <option value="flat">Flat ($)</option>
                    </select>
                </div>
                <div x-show="discount > 0">
                    <label class="{{ $label }}" for="discount_starts_at">Discount Starts</label>
                    <input id="discount_starts_at" type="datetime-local" name="discount_starts_at" value="{{ old('discount_starts_at', $product->discount_starts_at?->format('Y-m-d\\TH:i')) }}" class="{{ $input }}">
                </div>
                <div x-show="discount > 0">
                    <label class="{{ $label }}" for="discount_ends_at">Discount Ends</label>
                    <input id="discount_ends_at" type="datetime-local" name="discount_ends_at" value="{{ old('discount_ends_at', $product->discount_ends_at?->format('Y-m-d\\TH:i')) }}" class="{{ $input }}">
                </div>
                <div x-show="discount > 0" class="flex items-end">
                    <p class="text-sm text-gray-600 dark:text-gray-300">Customer pays: <strong class="text-gray-800 dark:text-white/90" x-text="'$' + finalPrice().toFixed(2)"></strong></p>
                </div>
            </div>

            <div class="mt-6 grid md:grid-cols-2 gap-6">
                <div>
                    <p class="{{ $label }}">Sizes</p>
                    <div class="flex flex-wrap gap-2">
                        @forelse ($sizes as $size)
                            <label class="cursor-pointer">
                                <input type="checkbox" class="peer sr-only" :checked="pickedSizes.includes({{ $size->id }})" @change="toggle(pickedSizes, {{ $size->id }})">
                                <span class="inline-flex min-w-10 justify-center rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 peer-checked:border-brand-500 peer-checked:bg-brand-50 dark:peer-checked:bg-brand-500/15 peer-checked:text-brand-500">{{ $size->name }}</span>
                            </label>
                        @empty
                            <p class="text-xs text-gray-500 dark:text-gray-400">No active sizes. <a class="text-brand-500 underline" href="{{ route('admin.sizes.index') }}">Add sizes</a></p>
                        @endforelse
                    </div>
                </div>
                <div>
                    <p class="{{ $label }}">Colors</p>
                    <div class="flex flex-wrap gap-2">
                        @forelse ($colors as $color)
                            <label class="cursor-pointer">
                                <input type="checkbox" class="peer sr-only" :checked="pickedColors.includes({{ $color->id }})" @change="toggle(pickedColors, {{ $color->id }})">
                                <span class="inline-flex items-center gap-2 rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-1.5 text-sm text-gray-700 dark:text-gray-300 peer-checked:border-brand-500 peer-checked:bg-brand-50 dark:peer-checked:bg-brand-500/15 peer-checked:text-brand-500">
                                    <span class="h-3.5 w-3.5 rounded-full border border-gray-300" style="background-color: {{ $color->hex_code }}"></span>{{ $color->name }}
                                </span>
                            </label>
                        @empty
                            <p class="text-xs text-gray-500 dark:text-gray-400">No active colors. <a class="text-brand-500 underline" href="{{ route('admin.colors.index') }}">Add colors</a></p>
                        @endforelse
                    </div>
                </div>
            </div>

            <div class="mt-6" x-show="pickedColors.length" x-cloak>
                <p class="{{ $label }}">Image per color <span class="text-gray-400">(optional, max 2 MB each)</span></p>
                <div class="grid md:grid-cols-3 gap-4">
                    <template x-for="id in pickedColors" :key="id">
                        <div>
                            <p class="mb-1 text-sm text-gray-700 dark:text-gray-300" x-text="colors.find(c => c.id === id)?.name"></p>
                            <input type="file" :name="`color_images[${id}]`" accept="image/jpeg,image/png,image/webp" class="{{ $input }}">
                            <template x-if="colorImages[id]">
                                <label class="mt-2 flex items-end gap-2 text-xs text-gray-700 dark:text-gray-300">
                                    <img :src="colorImages[id]" alt="Current color image" class="h-20 w-20 rounded-lg object-cover border border-gray-200 dark:border-gray-800">
                                    <input type="checkbox" name="remove_color_images[]" :value="id" class="{{ $check }}"> Remove
                                </label>
                            </template>
                        </div>
                    </template>
                </div>
            </div>

            <div class="mt-6 overflow-x-auto" x-show="rows.length" x-cloak>
                <table class="w-full text-sm text-left">
                    <thead class="text-xs uppercase text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-800">
                        <tr>
                            <th class="py-2 pr-3">Variant</th>
                            <th class="py-2 pr-3">SKU <span class="normal-case text-gray-400">(auto if empty)</span></th>
                            <th class="py-2 pr-3">Price +/− ($)</th>
                            <th class="py-2 pr-3">Stock</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-gray-200 dark:divide-gray-800">
                        <template x-for="(row, i) in rows" :key="row.size_id + '-' + row.color_id">
                            <tr>
                                <td class="py-2 pr-3 text-gray-800 dark:text-white/90" x-text="label(row)"></td>
                                <td class="py-2 pr-3">
                                    <input type="hidden" :name="`variants[${i}][size_id]`" :value="row.size_id">
                                    <input type="hidden" :name="`variants[${i}][color_id]`" :value="row.color_id">
                                    <input type="text" :name="`variants[${i}][sku]`" x-model="row.sku" class="{{ $input }}">
                                </td>
                                <td class="py-2 pr-3"><input type="number" step="0.01" :name="`variants[${i}][price_adjustment]`" x-model.number="row.price_adjustment" class="{{ $input }}"></td>
                                <td class="py-2 pr-3"><input type="number" min="0" required :name="`variants[${i}][stock_qty]`" x-model.number="row.stock_qty" class="{{ $input }}"></td>
                            </tr>
                        </template>
                    </tbody>
                </table>
            </div>

            <div class="mt-6 grid md:grid-cols-3 gap-4">
                <div>
                    <label class="{{ $label }}" for="stock_qty">Stock Qty <span x-show="rows.length" class="text-gray-400">(sum of variants)</span></label>
                    <input id="stock_qty" type="number" min="0" name="stock_qty" :readonly="rows.length > 0" :value="rows.length ? totalStock() : stock" @input="stock = $event.target.value" class="{{ $input }} read-only:opacity-60">
                </div>
            </div>
        </section>

        {{-- LTJ programmes --}}
        <section class="{{ $card }}">
            <h2 class="{{ $cardTitle }}">Bargain, Exchange &amp; Studio</h2>
            <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                <label class="inline-flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300">
                    <input type="hidden" name="is_customizable" value="0">
                    <input type="checkbox" name="is_customizable" value="1" @checked(old('is_customizable', $product->is_customizable)) class="{{ $check }}"> Customizable in Design Studio
                </label>
                <label class="inline-flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300">
                    <input type="hidden" name="enable_bargain" value="0">
                    <input type="checkbox" name="enable_bargain" value="1" @checked(old('enable_bargain', ! $isEdit || $product->min_bargain_price !== null)) class="{{ $check }}"> Enable Bargain (max 10% discount)
                </label>
                <label class="inline-flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300">
                    <input type="hidden" name="is_exchangeable" value="0">
                    <input type="checkbox" name="is_exchangeable" value="1" x-model="exchangeable" class="{{ $check }}"> Eligible for Product Exchange
                </label>
                <label class="inline-flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300" x-show="exchangeable">
                    Trade-in ceiling (%)
                    <input type="number" name="exchange_credit_pct" min="10" max="100" value="{{ old('exchange_credit_pct', $product->exchange_credit_pct ?? 70) }}" class="w-20 {{ $input }}">
                </label>
                <label class="inline-flex items-center gap-2 text-xs text-gray-700 dark:text-gray-300">
                    <input type="hidden" name="is_featured" value="0">
                    <input type="checkbox" name="is_featured" value="1" @checked(old('is_featured', $product->is_featured)) class="{{ $check }}"> Featured
                </label>
            </div>
        </section>

        {{-- SEO --}}
        <section class="{{ $card }}">
            <h2 class="{{ $cardTitle }}">SEO Meta Tags</h2>
            <div class="grid gap-4">
                <div>
                    <label class="{{ $label }}" for="meta_title">Meta Title</label>
                    <input id="meta_title" type="text" name="meta_title" maxlength="255" value="{{ old('meta_title', $product->meta_title) }}" :placeholder="name" class="{{ $input }}">
                </div>
                <div>
                    <label class="{{ $label }}" for="meta_description">Meta Description</label>
                    <textarea id="meta_description" name="meta_description" rows="2" maxlength="320" class="{{ $input }}">{{ old('meta_description', $product->meta_description) }}</textarea>
                </div>
            </div>
        </section>

        <div class="flex justify-end gap-3">
            <a href="{{ route('admin.products.index') }}" class="px-5 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 text-xs font-semibold uppercase text-gray-700 dark:text-gray-300">Cancel</a>
            <button type="submit" name="publish" value="unpublish" class="px-5 py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 text-xs font-semibold uppercase text-gray-700 dark:text-gray-300 cursor-pointer">Save &amp; Unpublish</button>
            <button type="submit" name="publish" value="publish" class="px-5 py-2.5 rounded-lg bg-brand-500 text-white text-xs font-semibold uppercase cursor-pointer">Save &amp; Publish</button>
        </div>
    </form>

    <script>
        document.addEventListener('alpine:init', () => {
            Alpine.data('productForm', (init) => ({
                sizes: init.sizes,
                colorImages: init.colorImages,
                colors: init.colors,
                name: init.name,
                sku: init.sku,
                skuTouched: init.sku !== '',
                tags: init.tags,
                tagDraft: '',
                basePrice: init.basePrice,
                discount: init.discount,
                discountType: init.discountType,
                exchangeable: init.exchangeable,
                stock: init.stock,
                thumb: null,
                gallery: [],
                pickedSizes: [...new Set(init.variants.map(v => Number(v.size_id)).filter(Boolean))],
                pickedColors: [...new Set(init.variants.map(v => Number(v.color_id)).filter(Boolean))],
                rows: init.variants.map(v => ({
                    size_id: v.size_id ? Number(v.size_id) : '',
                    color_id: v.color_id ? Number(v.color_id) : '',
                    sku: v.sku, price_adjustment: v.price_adjustment, stock_qty: v.stock_qty,
                })),

                init() {
                    this.$watch('pickedSizes', () => this.rebuild());
                    this.$watch('pickedColors', () => this.rebuild());
                },
                suggestSku() {
                    if (this.skuTouched) { return; }
                    const slug = this.name.toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24);
                    this.sku = slug ? 'LTJ-' + slug : '';
                },
                addTag() {
                    const t = this.tagDraft.trim().replace(/,$/, '');
                    if (t && !this.tags.includes(t) && this.tags.length < 30) { this.tags.push(t); }
                    this.tagDraft = '';
                },
                toggle(list, id) {
                    const i = list.indexOf(id);
                    i === -1 ? list.push(id) : list.splice(i, 1);
                },
                rebuild() {
                    const sizeIds = this.pickedSizes.length ? this.pickedSizes : [''];
                    const colorIds = this.pickedColors.length ? this.pickedColors : [''];
                    const next = [];
                    if (this.pickedSizes.length || this.pickedColors.length) {
                        for (const s of sizeIds) {
                            for (const c of colorIds) {
                                const old = this.rows.find(r => r.size_id === s && r.color_id === c);
                                next.push(old ?? { size_id: s, color_id: c, sku: '', price_adjustment: 0, stock_qty: 0 });
                            }
                        }
                    }
                    this.rows = next;
                },
                label(row) {
                    const s = this.sizes.find(x => x.id === row.size_id)?.name;
                    const c = this.colors.find(x => x.id === row.color_id)?.name;
                    return [s, c].filter(Boolean).join(' / ');
                },
                totalStock() {
                    return this.rows.reduce((sum, r) => sum + (Number(r.stock_qty) || 0), 0);
                },
                finalPrice() {
                    const base = Number(this.basePrice) || 0;
                    const d = Number(this.discount) || 0;
                    const off = this.discountType === 'flat' ? d : base * Math.min(d, 100) / 100;
                    return Math.max(0, base - off);
                },
                previewOne(e) {
                    const f = e.target.files[0];
                    return f ? URL.createObjectURL(f) : null;
                },
                previewMany(e) {
                    return Array.from(e.target.files).slice(0, 8).map(f => URL.createObjectURL(f));
                },
            }));
        });
    </script>
@endsection
