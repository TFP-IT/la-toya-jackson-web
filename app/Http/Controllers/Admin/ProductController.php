<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Modules\Commerce\Models\Brand;
use App\Modules\Commerce\Models\Category;
use App\Modules\Commerce\Models\Collection;
use App\Modules\Commerce\Models\Color;
use App\Modules\Commerce\Models\Product;
use App\Modules\Commerce\Models\ProductVariant;
use App\Modules\Commerce\Models\Size;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Illuminate\View\View;

class ProductController extends Controller
{
    public function index(Request $request): View
    {
        $search = trim((string) $request->query('q', ''));

        $products = Product::with(['collection', 'category', 'brand'])
            ->withCount('variants')
            ->when($search !== '', function ($query) use ($search): void {
                $term = '%'.addcslashes($search, '%_\\').'%';
                $query->where(fn ($q) => $q->where('name', 'like', $term)->orWhere('sku', 'like', $term));
            })
            ->latest()
            ->get();

        return view('admin.products.index', compact('products', 'search'));
    }

    public function create(): View
    {
        return $this->form(new Product);
    }

    public function edit(Product $product): View
    {
        return $this->form($product->load('variants'));
    }

    private function form(Product $product): View
    {
        $sizeIds = $product->exists ? $product->variants->pluck('size_id')->filter()->all() : [];
        $colorIds = $product->exists ? $product->variants->pluck('color_id')->filter()->all() : [];

        // Inactive records already used by this product stay selectable, so saving does not drop them.
        $activeOr = fn (array $ids) => fn ($query) => $query->where('status', 'active')->orWhereIn('id', $ids);

        return view('admin.products.form', [
            'product' => $product,
            'collections' => Collection::orderBy('name')->get(),
            'categories' => Category::with('parent')->where($activeOr(array_filter([$product->category_id])))->orderBy('name')->get()->sortBy('full_name')->values(),
            'brands' => Brand::where($activeOr(array_filter([$product->brand_id])))->orderBy('name')->get(),
            'sizes' => Size::where($activeOr($sizeIds))->orderBy('sort_order')->orderBy('name')->get(['id', 'name']),
            'colors' => Color::where($activeOr($colorIds))->orderBy('name')->get(['id', 'name', 'hex_code']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $this->validateProduct($request);
        $variantRows = $this->normalizeVariants($data['variants'] ?? [], $data['sku']);

        $paths = [];
        try {
            $product = DB::transaction(function () use ($request, $data, $variantRows, &$paths): Product {
                $thumbnail = $request->hasFile('thumbnail') ? $request->file('thumbnail')->store('products', 'public') : null;
                if ($thumbnail) {
                    $paths[] = $thumbnail;
                }
                $gallery = [];
                foreach ($request->file('gallery', []) as $file) {
                    $gallery[] = $paths[] = $file->store('products', 'public');
                }

                $sizeChart = $request->hasFile('size_chart') ? $request->file('size_chart')->store('products', 'public') : null;
                if ($sizeChart) {
                    $paths[] = $sizeChart;
                }

                $colorImages = $this->colorImages($request, [], $variantRows, $paths);

                $product = Product::create([
                    ...$this->attributes($request, $data, $variantRows),
                    'slug' => Str::slug($data['name']).'-'.Str::lower(Str::random(4)),
                    'thumbnail_path' => $thumbnail,
                    'gallery' => $gallery ?: null,
                    'size_chart_path' => $sizeChart,
                    'color_images' => $colorImages,
                    'min_bargain_price' => $request->boolean('enable_bargain', true) ? $this->bargainFloor($data) : null,
                    'status' => ($data['publish'] ?? 'publish') === 'unpublish' ? 'draft' : 'active',
                ]);

                $product->variants()->createMany($variantRows);

                return $product;
            });
        } catch (\Throwable $e) {
            Storage::disk('public')->delete($paths);

            throw $e;
        }

        AuditLog::record('product.created', $product, ['sku' => $product->sku, 'status' => $product->status], $request->user(), $request->ip());

        return redirect()->route('admin.products.index')->with('success', "Product {$product->sku} created".($product->status === 'draft' ? ' as draft.' : '.'));
    }

    /**
     * @return array<string, mixed>
     */
    private function validateProduct(Request $request, ?Product $product = null): array
    {
        $activeOrCurrent = fn (?int $currentId) => fn ($query) => $query->where('status', 'active')->when($currentId, fn ($q) => $q->orWhere('id', $currentId));

        $data = $request->validate([
            'collection_id' => ['nullable', 'exists:collections,id'],
            'category_id' => ['nullable', Rule::exists('categories', 'id')->where($activeOrCurrent($product?->category_id))],
            'brand_id' => ['nullable', Rule::exists('brands', 'id')->where($activeOrCurrent($product?->brand_id))],
            'sku' => ['required', 'string', 'max:64', Rule::unique('products', 'sku')->ignore($product)],
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:20000'],
            'tier' => ['required', 'in:fast,prestige'],
            'gender' => ['nullable', Rule::in(array_keys(Product::GENDERS))],
            'fit' => ['nullable', Rule::in(array_keys(Product::FITS))],
            'fabric' => ['nullable', 'string', 'max:255'],
            'care_instructions' => ['nullable', 'string', 'max:2000'],
            'country_of_origin' => ['nullable', 'string', 'max:100'],
            'model_info' => ['nullable', 'string', 'max:255'],
            'size_chart' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'remove_size_chart' => ['nullable', 'boolean'],
            'color_images' => ['nullable', 'array'],
            'color_images.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'remove_color_images' => ['nullable', 'array'],
            'remove_color_images.*' => ['integer'],
            'tags' => ['nullable', 'string', 'max:1000'],

            'thumbnail' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'gallery' => ['nullable', 'array', 'max:8'],
            'gallery.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'remove_thumbnail' => ['nullable', 'boolean'],
            'remove_gallery' => ['nullable', 'array'],
            'remove_gallery.*' => ['string'],

            'base_price' => ['required', 'numeric', 'min:0', 'max:9999999'],
            'discount' => ['nullable', 'numeric', 'min:0'],
            'discount_type' => ['nullable', 'in:percent,flat'],
            'discount_starts_at' => ['nullable', 'date'],
            'discount_ends_at' => ['nullable', 'date', 'after_or_equal:discount_starts_at'],

            'stock_qty' => ['nullable', 'integer', 'min:0'],

            'variants' => ['nullable', 'array', 'max:200'],
            'variants.*.size_id' => ['nullable', 'exists:sizes,id'],
            'variants.*.color_id' => ['nullable', 'exists:colors,id'],
            'variants.*.sku' => ['nullable', 'string', 'max:80', 'distinct'],
            'variants.*.price_adjustment' => ['nullable', 'numeric', 'min:-9999999', 'max:9999999'],
            'variants.*.stock_qty' => ['required_with:variants', 'integer', 'min:0'],

            'is_customizable' => ['nullable', 'boolean'],
            'is_featured' => ['nullable', 'boolean'],
            'enable_bargain' => ['nullable', 'boolean'],
            'is_exchangeable' => ['nullable', 'boolean'],
            'exchange_credit_pct' => ['nullable', 'integer', 'min:10', 'max:100'],

            'meta_title' => ['nullable', 'string', 'max:255'],
            'meta_description' => ['nullable', 'string', 'max:320'],
            'publish' => ['nullable', 'in:publish,unpublish'],
        ]);

        $discountType = $data['discount_type'] ?? 'percent';
        $discount = (float) ($data['discount'] ?? 0);
        if ($discountType === 'percent' && $discount > 100) {
            throw ValidationException::withMessages(['discount' => 'A percentage discount cannot exceed 100.']);
        }
        if ($discountType === 'flat' && $discount > (float) $data['base_price']) {
            throw ValidationException::withMessages(['discount' => 'A flat discount cannot exceed the base price.']);
        }

        $this->ensurePublishable($request, $data, $product);

        return $data;
    }

    /**
     * A product that goes live needs a category and at least one image.
     *
     * @param  array<string, mixed>  $data
     */
    private function ensurePublishable(Request $request, array $data, ?Product $product): void
    {
        $publish = $data['publish'] ?? null;
        $isPublishing = $product ? $publish === 'publish' : $publish !== 'unpublish';

        if (! $isPublishing) {
            return;
        }

        $keepsThumbnail = $product?->thumbnail_path && ! $request->boolean('remove_thumbnail');
        $keepsGallery = array_diff($product?->gallery ?? [], $data['remove_gallery'] ?? []) !== [];
        $hasImage = $request->hasFile('thumbnail') || $request->hasFile('gallery')
            || $keepsThumbnail || $keepsGallery || $product?->image_url;

        $errors = array_filter([
            'category_id' => empty($data['category_id']) ? 'Choose a category before publishing, or use “Save & Unpublish”.' : null,
            'thumbnail' => $hasImage ? null : 'Add a product image before publishing, or use “Save & Unpublish”.',
        ]);

        if ($errors !== []) {
            throw ValidationException::withMessages($errors);
        }
    }

    /**
     * Apply removals and uploads, keeping images only for colors the product still has.
     *
     * @param  array<int, string>  $current
     * @param  list<array<string, mixed>>  $variantRows
     * @param  list<string>  $storedPaths
     * @return array<int, string>|null
     */
    private function colorImages(Request $request, array $current, array $variantRows, array &$storedPaths): ?array
    {
        $colorIds = array_filter(array_column($variantRows, 'color_id'));
        $images = array_diff_key($current, array_flip($request->input('remove_color_images', [])));

        foreach ($request->file('color_images', []) as $colorId => $file) {
            if (in_array($colorId, $colorIds)) {
                $images[$colorId] = $storedPaths[] = $file->store('products', 'public');
            }
        }

        return array_intersect_key($images, array_flip($colorIds)) ?: null;
    }

    /**
     * Columns written the same way on create and update.
     *
     * @param  array<string, mixed>  $data
     * @param  list<array<string, mixed>>  $variantRows
     * @return array<string, mixed>
     */
    private function attributes(Request $request, array $data, array $variantRows): array
    {
        $tags = collect(preg_split('/[,\n]+/', (string) ($data['tags'] ?? '')))
            ->map(fn ($tag) => trim((string) $tag))
            ->filter()
            ->unique()
            ->take(30)
            ->values()
            ->all();

        return [
            'collection_id' => $data['collection_id'] ?? null,
            'category_id' => $data['category_id'] ?? null,
            'brand_id' => $data['brand_id'] ?? null,
            'sku' => $data['sku'],
            'name' => $data['name'],
            'description' => $data['description'] ?? null,
            'tier' => $data['tier'],
            'gender' => $data['gender'] ?? null,
            'fit' => $data['fit'] ?? null,
            'fabric' => $data['fabric'] ?? null,
            'care_instructions' => $data['care_instructions'] ?? null,
            'country_of_origin' => $data['country_of_origin'] ?? null,
            'model_info' => $data['model_info'] ?? null,
            'tags' => $tags ?: null,
            'base_price' => $data['base_price'],
            'discount' => (float) ($data['discount'] ?? 0),
            'discount_type' => $data['discount_type'] ?? 'percent',
            'discount_starts_at' => $data['discount_starts_at'] ?? null,
            'discount_ends_at' => $data['discount_ends_at'] ?? null,
            'stock_qty' => $variantRows ? array_sum(array_column($variantRows, 'stock_qty')) : (int) ($data['stock_qty'] ?? 0),
            'is_customizable' => $request->boolean('is_customizable'),
            'is_featured' => $request->boolean('is_featured'),
            'is_exchangeable' => $request->boolean('is_exchangeable', true),
            'exchange_credit_pct' => (int) ($data['exchange_credit_pct'] ?? 70),
            'meta_title' => $data['meta_title'] ?? null,
            'meta_description' => $data['meta_description'] ?? null,
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function bargainFloor(array $data): float
    {
        return round((float) $data['base_price'] * 0.90, 2);
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $data = $this->validateProduct($request, $product);
        $variantRows = $this->normalizeVariants($data['variants'] ?? [], $data['sku'], $product);

        $currentGallery = $product->gallery ?? [];
        $keptGallery = array_values(array_diff($currentGallery, $data['remove_gallery'] ?? []));
        if (count($keptGallery) + count($request->file('gallery', [])) > 8) {
            throw ValidationException::withMessages(['gallery' => 'A product can have at most 8 gallery images.']);
        }

        $oldPaths = $product->mediaPaths();
        $newPaths = [];

        try {
            DB::transaction(function () use ($request, $data, $product, $variantRows, $keptGallery, &$newPaths): void {
                $thumbnail = $request->boolean('remove_thumbnail') ? null : $product->thumbnail_path;
                if ($request->hasFile('thumbnail')) {
                    $thumbnail = $newPaths[] = $request->file('thumbnail')->store('products', 'public');
                }

                $gallery = $keptGallery;
                foreach ($request->file('gallery', []) as $file) {
                    $gallery[] = $newPaths[] = $file->store('products', 'public');
                }

                $sizeChart = $request->boolean('remove_size_chart') ? null : $product->size_chart_path;
                if ($request->hasFile('size_chart')) {
                    $sizeChart = $newPaths[] = $request->file('size_chart')->store('products', 'public');
                }

                $colorImages = $this->colorImages($request, $product->color_images ?? [], $variantRows, $newPaths);

                $minBargainPrice = null;
                if ($request->boolean('enable_bargain', true)) {
                    // Keep a hand-set floor unless the price changed.
                    $priceChanged = (float) $data['base_price'] !== (float) $product->base_price;
                    $minBargainPrice = $priceChanged || $product->min_bargain_price === null
                        ? $this->bargainFloor($data)
                        : $product->min_bargain_price;
                }

                $status = match ($data['publish'] ?? null) {
                    'publish' => 'active',
                    'unpublish' => 'draft',
                    default => $product->status,
                };

                $product->update([
                    ...$this->attributes($request, $data, $variantRows),
                    'thumbnail_path' => $thumbnail,
                    'gallery' => $gallery ?: null,
                    'size_chart_path' => $sizeChart,
                    'color_images' => $colorImages,
                    'min_bargain_price' => $minBargainPrice,
                    'status' => $status,
                ]);

                $this->syncVariants($product, $variantRows);
            });
        } catch (\Throwable $e) {
            Storage::disk('public')->delete($newPaths);

            throw $e;
        }

        $usedPaths = $product->mediaPaths();
        Storage::disk('public')->delete(array_values(array_diff($oldPaths, $usedPaths)));

        AuditLog::record('product.updated', $product, ['sku' => $product->sku, 'status' => $product->status], $request->user(), $request->ip());

        return redirect()->route('admin.products.index')->with('success', "Product {$product->sku} updated.");
    }

    /**
     * Match variants on size and color so that unchanged combinations keep their IDs.
     *
     * @param  list<array<string, mixed>>  $rows
     */
    private function syncVariants(Product $product, array $rows): void
    {
        $key = fn (mixed $sizeId, mixed $colorId): string => $sizeId.'-'.$colorId;
        $existing = $product->variants()->get()->keyBy(fn (ProductVariant $variant) => $key($variant->size_id, $variant->color_id));
        $wanted = collect($rows)->keyBy(fn (array $row) => $key($row['size_id'], $row['color_id']));

        $existing->diffKeys($wanted)->each->delete();

        // Park the SKUs first so two variants can swap them without breaking the unique index.
        $existing->intersectByKeys($wanted)->each(fn (ProductVariant $variant) => $variant->update(['sku' => 'tmp-'.$variant->id]));

        foreach ($wanted as $combination => $row) {
            $existing->has($combination)
                ? $existing[$combination]->update($row)
                : $product->variants()->create($row);
        }
    }

    /**
     * @param  array<int, array<string, mixed>>  $rows
     * @return list<array<string, mixed>>
     */
    private function normalizeVariants(array $rows, string $productSku, ?Product $product = null): array
    {
        $sizes = Size::pluck('name', 'id');
        $colors = Color::pluck('name', 'id');
        $seen = [];
        $result = [];

        foreach (array_values($rows) as $index => $row) {
            $sizeId = ($row['size_id'] ?? null) ?: null;
            $colorId = ($row['color_id'] ?? null) ?: null;

            if ($sizeId === null && $colorId === null) {
                throw ValidationException::withMessages(["variants.$index.size_id" => 'Each variant needs a size or a color.']);
            }

            $key = $sizeId.'-'.$colorId;
            if (isset($seen[$key])) {
                throw ValidationException::withMessages(["variants.$index.size_id" => 'Duplicate size/color combination.']);
            }
            $seen[$key] = true;

            $sku = trim((string) ($row['sku'] ?? ''));
            if ($sku === '') {
                $sku = Str::upper($productSku.'-'.Str::slug(($sizes[$sizeId] ?? '').' '.($colors[$colorId] ?? '')));
            }

            $takenElsewhere = ProductVariant::where('sku', $sku)
                ->when($product, fn ($query) => $query->where('product_id', '!=', $product->id))
                ->exists();

            if ($takenElsewhere || in_array($sku, array_column($result, 'sku'), true)) {
                throw ValidationException::withMessages(["variants.$index.sku" => "Variant SKU {$sku} is already in use."]);
            }

            $result[] = [
                'size_id' => $sizeId,
                'color_id' => $colorId,
                'sku' => $sku,
                'price_adjustment' => (float) ($row['price_adjustment'] ?? 0),
                'stock_qty' => (int) ($row['stock_qty'] ?? 0),
            ];
        }

        return $result;
    }

    /**
     * Copy a product into a new draft with its own image files and no stock.
     */
    public function duplicate(Request $request, Product $product): RedirectResponse
    {
        $product->load('variants.size', 'variants.color');

        $base = Str::substr($product->sku, 0, 55);
        $sku = $base.'-COPY';
        for ($number = 2; Product::where('sku', $sku)->exists(); $number++) {
            $sku = $base.'-COPY'.$number;
        }

        $disk = Storage::disk('public');
        $copies = [];
        foreach ($product->mediaPaths() as $path) {
            if ($disk->exists($path)) {
                $copies[$path] = 'products/'.Str::random(40).'.'.pathinfo($path, PATHINFO_EXTENSION);
                $disk->copy($path, $copies[$path]);
            }
        }
        $copyOf = fn (?string $path): ?string => $copies[$path] ?? null;

        $copy = DB::transaction(function () use ($product, $sku, $copyOf): Product {
            $copy = $product->replicate();
            $copy->fill([
                'sku' => $sku,
                'name' => Str::limit($product->name, 245, '').' (Copy)',
                'slug' => Str::slug($product->name).'-'.Str::lower(Str::random(6)),
                'status' => 'draft',
                'is_featured' => false,
                'stock_qty' => 0,
                'thumbnail_path' => $copyOf($product->thumbnail_path),
                'size_chart_path' => $copyOf($product->size_chart_path),
                'gallery' => array_values(array_filter(array_map($copyOf, $product->gallery ?? []))) ?: null,
                'color_images' => array_filter(array_map($copyOf, $product->color_images ?? [])) ?: null,
            ])->save();

            foreach ($product->variants as $variant) {
                $copy->variants()->create([
                    'size_id' => $variant->size_id,
                    'color_id' => $variant->color_id,
                    'sku' => Str::upper(Str::substr($sku.'-'.Str::slug($variant->size?->name.' '.$variant->color?->name), 0, 80)),
                    'price_adjustment' => $variant->price_adjustment,
                    'stock_qty' => 0,
                ]);
            }

            return $copy;
        });

        AuditLog::record('product.duplicated', $copy, ['sku' => $copy->sku, 'from' => $product->sku], $request->user(), $request->ip());

        return redirect()->route('admin.products.edit', $copy)->with('success', "Copy created as draft {$copy->sku}. Update it, then publish.");
    }

    public function toggleExchange(Request $request, Product $product): RedirectResponse
    {
        $data = $request->validate([
            'is_exchangeable' => ['required', 'boolean'],
            'exchange_credit_pct' => ['nullable', 'integer', 'min:10', 'max:100'],
        ]);

        $product->update([
            'is_exchangeable' => (bool) $data['is_exchangeable'],
            'exchange_credit_pct' => (int) ($data['exchange_credit_pct'] ?? $product->exchange_credit_pct ?? 70),
        ]);

        AuditLog::record('product.exchange_updated', $product, [
            'is_exchangeable' => $product->is_exchangeable,
            'exchange_credit_pct' => $product->exchange_credit_pct,
        ], $request->user(), $request->ip());

        return redirect()->route('admin.products.index')
            ->with('success', "Exchange settings updated for {$product->sku}.");
    }

    public function destroy(Request $request, Product $product): RedirectResponse
    {
        // Deleting a product cascades to these records, so it is only allowed when there are none.
        $history = array_keys(array_filter([
            'auctions' => $product->auctions()->exists(),
            'bargain offers' => $product->bargainOffers()->exists(),
            'exchange listings' => $product->exchangeListings()->exists(),
            'passports' => $product->passports()->exists(),
            'community designs' => $product->communityDesigns()->exists(),
        ]));

        if ($history !== []) {
            return redirect()->route('admin.products.index')->with('error', "{$product->sku} cannot be deleted because it has ".implode(', ', $history).'. Edit it and use “Save & Unpublish” instead.');
        }

        $paths = $product->mediaPaths();

        $product->delete();
        Storage::disk('public')->delete($paths);

        AuditLog::record('product.deleted', $product, ['sku' => $product->sku], $request->user(), $request->ip());

        return redirect()->route('admin.products.index')->with('success', 'Product deleted.');
    }

    public function categories(): View
    {
        $categories = Category::whereNull('parent_id')
            ->withCount('products')
            ->with(['children' => fn ($q) => $q->withCount('products')])
            ->orderBy('name')
            ->get();

        return view('admin.categories.index', compact('categories'));
    }

    public function storeCategory(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'parent_id' => ['nullable', Rule::exists('categories', 'id')->whereNull('parent_id')],
            'name' => [
                'required', 'string', 'max:255',
                Rule::unique('categories', 'name')->where(fn ($q) => $q->where('parent_id', $request->input('parent_id') ?: null)),
            ],
            'description' => ['nullable', 'string', 'max:1000'],
            'status' => ['required', 'in:active,inactive'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        if ($request->hasFile('image')) {
            $data['image_path'] = $request->file('image')->store('categories', 'public');
        }
        unset($data['image']);

        $data['parent_id'] = $data['parent_id'] ?? null;
        $data['slug'] = Str::slug($data['name']).'-'.Str::lower(Str::random(4));

        Category::create($data);

        return redirect()->route('admin.categories.index')->with('success', $data['parent_id'] ? 'Subcategory created.' : 'Category created.');
    }

    public function updateCategoryStatus(Request $request, Category $category): RedirectResponse
    {
        $data = $request->validate(['status' => ['required', 'in:active,inactive']]);

        $category->update($data);

        return redirect()->route('admin.categories.index')->with('success', 'Category status updated.');
    }

    public function destroyCategory(Category $category): RedirectResponse
    {
        $paths = $category->children()->pluck('image_path')->push($category->image_path)->filter();

        $category->delete();
        Storage::disk('public')->delete($paths->all());

        return redirect()->route('admin.categories.index')->with('success', 'Category deleted.');
    }
}
