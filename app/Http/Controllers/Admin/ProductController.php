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
        return view('admin.products.create', [
            'collections' => Collection::orderBy('name')->get(),
            'categories' => Category::with('parent')->where('status', 'active')->orderBy('name')->get()->sortBy('full_name')->values(),
            'brands' => Brand::where('status', 'active')->orderBy('name')->get(),
            'sizes' => Size::where('status', 'active')->orderBy('sort_order')->orderBy('name')->get(['id', 'name']),
            'colors' => Color::where('status', 'active')->orderBy('name')->get(['id', 'name', 'hex_code']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'collection_id' => ['nullable', 'exists:collections,id'],
            'category_id' => ['nullable', Rule::exists('categories', 'id')->where('status', 'active')],
            'brand_id' => ['nullable', Rule::exists('brands', 'id')->where('status', 'active')],
            'sku' => ['required', 'string', 'max:64', 'unique:products,sku'],
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:20000'],
            'tier' => ['required', 'in:fast,prestige'],
            'unit' => ['nullable', 'string', 'max:30'],
            'min_qty' => ['nullable', 'integer', 'min:1', 'max:1000'],
            'barcode' => ['nullable', 'string', 'max:64'],
            'tags' => ['nullable', 'string', 'max:1000'],

            'thumbnail' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'gallery' => ['nullable', 'array', 'max:8'],
            'gallery.*' => ['image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            'video_url' => ['nullable', 'url', 'max:255'],

            'base_price' => ['required', 'numeric', 'min:0', 'max:9999999'],
            'discount' => ['nullable', 'numeric', 'min:0'],
            'discount_type' => ['nullable', 'in:percent,flat'],
            'discount_starts_at' => ['nullable', 'date'],
            'discount_ends_at' => ['nullable', 'date', 'after_or_equal:discount_starts_at'],

            'stock_qty' => ['nullable', 'integer', 'min:0'],
            'low_stock_qty' => ['nullable', 'integer', 'min:0'],
            'stock_visibility' => ['nullable', 'in:quantity,text,hide'],

            'variants' => ['nullable', 'array', 'max:200'],
            'variants.*.size_id' => ['nullable', 'exists:sizes,id'],
            'variants.*.color_id' => ['nullable', 'exists:colors,id'],
            'variants.*.sku' => ['nullable', 'string', 'max:80', 'distinct'],
            'variants.*.price_adjustment' => ['nullable', 'numeric', 'min:-9999999', 'max:9999999'],
            'variants.*.stock_qty' => ['required_with:variants', 'integer', 'min:0'],

            'is_customizable' => ['nullable', 'boolean'],
            'is_featured' => ['nullable', 'boolean'],
            'is_refundable' => ['nullable', 'boolean'],
            'enable_bargain' => ['nullable', 'boolean'],
            'is_exchangeable' => ['nullable', 'boolean'],
            'exchange_credit_pct' => ['nullable', 'integer', 'min:10', 'max:100'],

            'cash_on_delivery' => ['nullable', 'boolean'],
            'shipping_type' => ['nullable', 'in:free,flat_rate'],
            'flat_shipping_cost' => ['nullable', 'numeric', 'min:0'],
            'est_shipping_days' => ['nullable', 'integer', 'min:1', 'max:365'],
            'warranty_note' => ['nullable', 'string', 'max:2000'],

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

        $variantRows = $this->normalizeVariants($data['variants'] ?? [], $data['sku']);

        $paths = [];
        try {
            $product = DB::transaction(function () use ($request, $data, $variantRows, $discount, $discountType, &$paths): Product {
                $thumbnail = $request->hasFile('thumbnail') ? $request->file('thumbnail')->store('products', 'public') : null;
                if ($thumbnail) {
                    $paths[] = $thumbnail;
                }
                $gallery = [];
                foreach ($request->file('gallery', []) as $file) {
                    $gallery[] = $paths[] = $file->store('products', 'public');
                }

                $tags = collect(preg_split('/[,\n]+/', (string) ($data['tags'] ?? '')))
                    ->map(fn ($tag) => trim((string) $tag))
                    ->filter()
                    ->unique()
                    ->take(30)
                    ->values()
                    ->all();

                $product = Product::create([
                    'collection_id' => $data['collection_id'] ?? null,
                    'category_id' => $data['category_id'] ?? null,
                    'brand_id' => $data['brand_id'] ?? null,
                    'sku' => $data['sku'],
                    'name' => $data['name'],
                    'slug' => Str::slug($data['name']).'-'.Str::lower(Str::random(4)),
                    'description' => $data['description'] ?? null,
                    'tier' => $data['tier'],
                    'unit' => $data['unit'] ?? null,
                    'min_qty' => (int) ($data['min_qty'] ?? 1),
                    'barcode' => $data['barcode'] ?? null,
                    'tags' => $tags ?: null,
                    'thumbnail_path' => $thumbnail,
                    'gallery' => $gallery ?: null,
                    'video_url' => $data['video_url'] ?? null,
                    'base_price' => $data['base_price'],
                    'discount' => $discount,
                    'discount_type' => $discountType,
                    'discount_starts_at' => $data['discount_starts_at'] ?? null,
                    'discount_ends_at' => $data['discount_ends_at'] ?? null,
                    'stock_qty' => $variantRows ? array_sum(array_column($variantRows, 'stock_qty')) : (int) ($data['stock_qty'] ?? 0),
                    'low_stock_qty' => (int) ($data['low_stock_qty'] ?? 1),
                    'stock_visibility' => $data['stock_visibility'] ?? 'quantity',
                    'is_customizable' => $request->boolean('is_customizable'),
                    'is_featured' => $request->boolean('is_featured'),
                    'is_refundable' => $request->boolean('is_refundable', true),
                    'is_exchangeable' => $request->boolean('is_exchangeable', true),
                    'exchange_credit_pct' => (int) ($data['exchange_credit_pct'] ?? 70),
                    'min_bargain_price' => $request->boolean('enable_bargain', true)
                        ? round((float) $data['base_price'] * 0.90, 2)
                        : null,
                    'cash_on_delivery' => $request->boolean('cash_on_delivery', true),
                    'shipping_type' => $data['shipping_type'] ?? 'free',
                    'flat_shipping_cost' => ($data['shipping_type'] ?? 'free') === 'flat_rate' ? (float) ($data['flat_shipping_cost'] ?? 0) : 0,
                    'est_shipping_days' => $data['est_shipping_days'] ?? null,
                    'warranty_note' => $data['warranty_note'] ?? null,
                    'meta_title' => $data['meta_title'] ?? null,
                    'meta_description' => $data['meta_description'] ?? null,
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
     * @param  array<int, array<string, mixed>>  $rows
     * @return list<array<string, mixed>>
     */
    private function normalizeVariants(array $rows, string $productSku): array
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

            if (ProductVariant::where('sku', $sku)->exists()) {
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

    public function destroy(Product $product): RedirectResponse
    {
        $paths = array_filter([$product->thumbnail_path, ...($product->gallery ?? [])]);

        $product->delete();
        Storage::disk('public')->delete($paths);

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
