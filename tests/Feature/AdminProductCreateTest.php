<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Commerce\Models\Attribute;
use App\Modules\Commerce\Models\AttributeValue;
use App\Modules\Commerce\Models\Brand;
use App\Modules\Commerce\Models\CartItem;
use App\Modules\Commerce\Models\Category;
use App\Modules\Commerce\Models\Product;
use Database\Seeders\RbacSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class AdminProductCreateTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        $this->seed(RbacSeeder::class);
        $admin = User::factory()->create(['role' => 'super_admin', 'status' => 'active']);
        $admin->syncRoles([Role::findByName('super_admin')]);

        return $admin;
    }

    private function value(string $attribute, string $value, ?string $hex = null): AttributeValue
    {
        return Attribute::firstOrCreate(['name' => $attribute], ['input_type' => $hex ? 'color' : 'text', 'sort_order' => $hex ? 100 : 10])
            ->values()->create(['value' => $value, 'hex_code' => $hex]);
    }

    private function category(string $name, string ...$attributes): Category
    {
        $category = Category::create(['name' => $name, 'slug' => strtolower($name), 'status' => 'active']);
        $category->productAttributes()->attach(Attribute::whereIn('name', $attributes)->pluck('id'));

        return $category;
    }

    public function test_create_page_lists_dynamic_catalog_data(): void
    {
        Brand::create(['name' => 'Atelier', 'slug' => 'atelier', 'status' => 'active']);
        Brand::create(['name' => 'HiddenBrand', 'slug' => 'hidden', 'status' => 'inactive']);
        $this->value('Size', 'XL');
        $this->value('Color', 'Midnight', '#111111');

        $this->actingAs($this->admin())->get('/admin/products/create')
            ->assertOk()
            ->assertSee('Atelier')->assertDontSee('HiddenBrand')
            ->assertSee('XL')->assertSee('Midnight');
    }

    public function test_product_is_created_with_variants_media_discount_and_tags(): void
    {
        Storage::fake('public');
        $admin = $this->admin();
        $brand = Brand::create(['name' => 'Atelier', 'slug' => 'atelier', 'status' => 'active']);
        $m = $this->value('Size', 'M');
        $l = $this->value('Size', 'L');
        $black = $this->value('Color', 'Black', '#000000');
        $category = $this->category('Shirts', 'Size', 'Color');

        $this->actingAs($admin)->post('/admin/products', [
            'sku' => 'LTJ-T-1',
            'name' => 'Linen Shirt',
            'tier' => 'prestige',
            'category_id' => $category->id,
            'brand_id' => $brand->id,
            'base_price' => 100,
            'discount' => 20,
            'discount_type' => 'percent',
            'tags' => 'linen, summer, linen',
            'stock_qty' => 999,
            'thumbnail' => UploadedFile::fake()->image('t.jpg'),
            'gallery' => [UploadedFile::fake()->image('a.jpg'), UploadedFile::fake()->image('b.png')],
            'variants' => [
                ['value_ids' => [$black->id, $m->id], 'sku' => '', 'price_adjustment' => 0, 'stock_qty' => 5],
                ['value_ids' => [$l->id, $black->id], 'sku' => 'LTJ-T-1-LB', 'price_adjustment' => 10, 'stock_qty' => 7],
            ],
            'publish' => 'publish',
        ])->assertRedirect('/admin/products')->assertSessionHasNoErrors();

        $product = Product::with('variants')->where('sku', 'LTJ-T-1')->firstOrFail();

        $this->assertSame('active', $product->status);
        $this->assertSame(12, $product->stock_qty);
        $this->assertSame(['linen', 'summer'], $product->tags);
        $this->assertSame(80.0, $product->final_price);
        $this->assertCount(2, $product->variants);
        $this->assertSame('LTJ-T-1-M-BLACK', $product->variants->first()->sku);
        $this->assertCount(2, $product->gallery);
        Storage::disk('public')->assertExists($product->thumbnail_path);
    }

    public function test_unpublish_saves_draft_hidden_from_shop(): void
    {
        $this->actingAs($this->admin())->post('/admin/products', [
            'sku' => 'LTJ-D-1', 'name' => 'Draft Tee', 'tier' => 'fast', 'base_price' => 10, 'stock_qty' => 3, 'publish' => 'unpublish',
        ])->assertRedirect('/admin/products');

        $this->assertSame('draft', Product::where('sku', 'LTJ-D-1')->value('status'));
    }

    public function test_invalid_discount_and_duplicate_variants_are_rejected(): void
    {
        $admin = $this->admin();
        $m = $this->value('Size', 'M');

        $this->actingAs($admin)->post('/admin/products', [
            'sku' => 'LTJ-X-1', 'name' => 'X', 'tier' => 'fast', 'base_price' => 10, 'discount' => 150, 'discount_type' => 'percent', 'stock_qty' => 1,
        ])->assertSessionHasErrors('discount');

        $this->actingAs($admin)->post('/admin/products', [
            'sku' => 'LTJ-X-2', 'name' => 'X', 'tier' => 'fast', 'base_price' => 10, 'publish' => 'unpublish',
            'variants' => [
                ['value_ids' => [$m->id], 'stock_qty' => 1],
                ['value_ids' => [$m->id], 'stock_qty' => 2],
            ],
        ])->assertSessionHasErrors('variants.1.value_ids');

        $this->assertDatabaseMissing('products', ['sku' => 'LTJ-X-2']);
    }

    public function test_attributes_and_values_are_managed_and_in_use_ones_are_protected(): void
    {
        $this->actingAs($this->admin())->post('/admin/attributes', ['name' => 'Volume', 'input_type' => 'text', 'status' => 'active'])
            ->assertRedirect('/admin/attributes');
        $volume = Attribute::where('name', 'Volume')->firstOrFail();

        $this->post("/admin/attributes/{$volume->id}/values", ['value' => '50 ml', 'status' => 'active'])->assertSessionHasNoErrors();
        $this->post("/admin/attributes/{$volume->id}/values", ['value' => '50 ml', 'status' => 'active'])->assertSessionHasErrors('value');
        $value = $volume->values()->firstOrFail();
        $this->get('/admin/attributes')->assertOk()->assertSee('50 ml');

        // The same text is allowed under another attribute, and colors need a color code.
        $color = Attribute::create(['name' => 'Color', 'input_type' => 'color']);
        $this->post("/admin/attributes/{$color->id}/values", ['value' => '50 ml', 'status' => 'active'])->assertSessionHasErrors('hex_code');
        $this->put("/admin/attributes/{$color->id}/values/{$value->id}", ['value' => 'x', 'hex_code' => '#000000', 'status' => 'active'])->assertNotFound();

        $product = Product::create(['sku' => 'LTJ-V-1', 'name' => 'Polish', 'slug' => 'polish', 'tier' => 'fast', 'base_price' => 5, 'status' => 'draft']);
        $product->variants()->create(['combination_key' => (string) $value->id, 'sku' => 'LTJ-V-1-50', 'stock_qty' => 1])->values()->attach($value);

        $this->delete("/admin/attributes/{$volume->id}/values/{$value->id}")->assertSessionHas('error');
        $this->delete("/admin/attributes/{$volume->id}")->assertSessionHas('error');
        $this->assertDatabaseHas('attribute_values', ['id' => $value->id]);

        $product->delete();
        $this->delete("/admin/attributes/{$volume->id}")->assertSessionHas('success');
        $this->assertDatabaseMissing('attribute_values', ['id' => $value->id]);
    }

    public function test_variants_are_limited_to_the_category_attributes_which_subcategories_inherit(): void
    {
        $shoeSize = $this->value('Shoe Size', '42');
        $clothingSize = $this->value('Clothing Size', 'XL');
        $footwear = $this->category('Footwear', 'Shoe Size');
        $sneakers = Category::create(['parent_id' => $footwear->id, 'name' => 'Sneakers', 'slug' => 'sneakers', 'status' => 'active']);
        $data = ['sku' => 'LTJ-S-1', 'name' => 'Sneaker', 'tier' => 'fast', 'base_price' => 50, 'category_id' => $sneakers->id, 'publish' => 'unpublish'];

        $this->actingAs($this->admin())->post('/admin/products', [...$data, 'variants' => [['value_ids' => [$clothingSize->id], 'stock_qty' => 1]]])
            ->assertSessionHasErrors('variants.0.value_ids');

        $this->post('/admin/products', [...$data, 'variants' => [['value_ids' => [$shoeSize->id], 'stock_qty' => 3]]])
            ->assertSessionHasNoErrors();

        $product = Product::where('sku', 'LTJ-S-1')->firstOrFail();
        $this->assertSame('LTJ-S-1-42', $product->variants()->value('sku'));

        $product->update(['status' => 'active']);
        $this->get("/products/{$product->slug}")->assertOk()->assertInertia(fn ($page) => $page
            ->where('product.variants.0.options.0.name', 'Shoe Size')
            ->where('product.variants.0.options.0.value', '42'));

        $this->post('/cart', ['product_id' => $product->id, 'variant_id' => $product->variants()->value('id')]);
        $this->assertSame([['name' => 'Shoe Size', 'value' => '42', 'hex' => null]], CartItem::firstOrFail()->customization_snapshot['options']);
    }

    public function test_category_attributes_can_be_changed(): void
    {
        $this->value('Shoe Size', '42');
        $category = $this->category('Footwear');

        $this->actingAs($this->admin())->patch("/admin/categories/{$category->id}/attributes", ['attribute_ids' => [Attribute::value('id')]])
            ->assertRedirect('/admin/categories');
        $this->assertSame(1, $category->productAttributes()->count());
        $this->get('/admin/categories')->assertOk()->assertSee('Shoe Size');

        $this->patch("/admin/categories/{$category->id}/attributes")->assertSessionHasNoErrors();
        $this->assertSame(0, $category->productAttributes()->count());
    }

    public function test_products_can_be_searched_by_name_or_sku(): void
    {
        $admin = $this->admin();
        Product::create(['sku' => 'LTJ-ALPHA-1', 'name' => 'Alpha Hoodie', 'slug' => 'alpha-hoodie', 'tier' => 'fast', 'base_price' => 10, 'stock_qty' => 1, 'status' => 'active']);
        Product::create(['sku' => 'LTJ-BETA-1', 'name' => 'Beta Jacket', 'slug' => 'beta-jacket', 'tier' => 'fast', 'base_price' => 10, 'stock_qty' => 1, 'status' => 'active']);

        $this->actingAs($admin)->get('/admin/products?q=hoodie')->assertOk()->assertSee('Alpha Hoodie')->assertDontSee('Beta Jacket');
        $this->get('/admin/products?q=BETA-1')->assertOk()->assertSee('Beta Jacket')->assertDontSee('Alpha Hoodie');
        $this->get('/admin/products')->assertOk()->assertSee('Alpha Hoodie')->assertSee('Beta Jacket')->assertSee('Search products');
    }

    public function test_product_can_be_edited_keeping_variant_ids_and_removing_images(): void
    {
        Storage::fake('public');
        $admin = $this->admin();
        $m = $this->value('Size', 'M');
        $l = $this->value('Size', 'L');
        Storage::disk('public')->put('products/shared.jpg', 'x');
        Storage::disk('public')->put('products/side.jpg', 'x');
        $product = Product::create(['sku' => 'LTJ-E-1', 'name' => 'Old Name', 'slug' => 'old-name', 'tier' => 'fast', 'base_price' => 100, 'min_bargain_price' => 80, 'stock_qty' => 5, 'status' => 'draft', 'thumbnail_path' => 'products/shared.jpg', 'gallery' => ['products/shared.jpg', 'products/side.jpg']]);
        $kept = $product->variants()->create(['combination_key' => (string) $m->id, 'sku' => 'LTJ-E-1-M', 'stock_qty' => 5]);
        $kept->values()->attach($m);

        $this->actingAs($admin)->get("/admin/products/{$product->id}/edit")->assertOk()->assertSee('Old Name')->assertSee('LTJ-E-1-M');

        $this->put("/admin/products/{$product->id}", [
            'sku' => 'LTJ-E-1', 'name' => 'New Name', 'tier' => 'fast', 'base_price' => 100,
            'remove_gallery' => ['products/shared.jpg', 'products/side.jpg'],
            'variants' => [
                ['value_ids' => [$m->id], 'sku' => 'LTJ-E-1-M', 'stock_qty' => 2],
                ['value_ids' => [$l->id], 'sku' => '', 'stock_qty' => 3],
            ],
        ])->assertRedirect('/admin/products')->assertSessionHasNoErrors();

        $product->refresh();
        $this->assertSame('New Name', $product->name);
        $this->assertSame('old-name', $product->slug);
        $this->assertSame('draft', $product->status);
        $this->assertSame(5, $product->stock_qty);
        $this->assertSame(80.0, (float) $product->min_bargain_price);
        $this->assertNull($product->gallery);
        $this->assertSame(2, $kept->refresh()->stock_qty);
        $this->assertSame(2, $product->variants()->count());
        Storage::disk('public')->assertExists('products/shared.jpg');
        Storage::disk('public')->assertMissing('products/side.jpg');

        $this->put("/admin/products/{$product->id}", [
            'sku' => 'LTJ-E-1', 'name' => 'New Name', 'tier' => 'fast', 'base_price' => 100, 'stock_qty' => 9, 'enable_bargain' => 0, 'publish' => 'publish',
            'category_id' => Category::create(['name' => 'Coats', 'slug' => 'coats', 'status' => 'active'])->id,
            'thumbnail' => UploadedFile::fake()->image('new.jpg'),
        ])->assertSessionHasNoErrors();

        $product->refresh();
        $this->assertSame('active', $product->status);
        $this->assertNull($product->min_bargain_price);
        $this->assertSame(9, $product->stock_qty);
        $this->assertSame(0, $product->variants()->count());
    }

    public function test_product_with_history_cannot_be_deleted(): void
    {
        $admin = $this->admin();
        $plain = Product::create(['sku' => 'LTJ-P-1', 'name' => 'Plain', 'slug' => 'plain', 'tier' => 'fast', 'base_price' => 10, 'stock_qty' => 1, 'status' => 'active']);
        $auctioned = Product::create(['sku' => 'LTJ-P-2', 'name' => 'Auctioned', 'slug' => 'auctioned', 'tier' => 'prestige', 'base_price' => 10, 'stock_qty' => 1, 'status' => 'active']);
        $auctioned->auctions()->create(['title' => 'Lot', 'starting_bid' => 10, 'current_high_bid' => 10, 'starts_at' => now(), 'ends_at' => now()->addDay(), 'status' => 'active']);

        $this->actingAs($admin)->delete("/admin/products/{$auctioned->id}")->assertSessionHas('error');
        $this->assertDatabaseHas('products', ['id' => $auctioned->id]);

        $this->delete("/admin/products/{$plain->id}")->assertSessionHas('success');
        $this->assertDatabaseMissing('products', ['id' => $plain->id]);
    }

    public function test_apparel_details_are_saved_shown_and_size_chart_can_be_removed(): void
    {
        Storage::fake('public');
        $category = Category::create(['name' => 'Tees', 'slug' => 'tees', 'status' => 'active']);
        $data = ['category_id' => $category->id, 'sku' => 'LTJ-F-1', 'name' => 'Fit Tee', 'tier' => 'fast', 'base_price' => 10, 'stock_qty' => 1];

        $this->actingAs($this->admin())->post('/admin/products', [
            ...$data,
            'gender' => 'women',
            'fit' => 'oversized',
            'fabric' => '100% organic cotton',
            'care_instructions' => 'Wash cold.',
            'country_of_origin' => 'Italy',
            'model_info' => 'Model wears M',
            'size_chart' => UploadedFile::fake()->image('chart.png'),
            'thumbnail' => UploadedFile::fake()->image('tee.jpg'),
        ])->assertSessionHasNoErrors();

        $product = Product::where('sku', 'LTJ-F-1')->firstOrFail();
        $chart = $product->size_chart_path;
        Storage::disk('public')->assertExists($chart);

        $this->get("/products/{$product->slug}")->assertOk()->assertInertia(fn ($page) => $page
            ->where('product.fabric', '100% organic cotton')
            ->where('product.fit', 'oversized')
            ->where('product.size_chart_url', asset('storage/'.$chart)));
        $this->get("/admin/products/{$product->id}/edit")->assertOk()->assertSee('100% organic cotton');

        $this->put("/admin/products/{$product->id}", [...$data, 'gender' => 'alien'])->assertSessionHasErrors('gender');
        $this->put("/admin/products/{$product->id}", [...$data, 'gender' => 'men', 'remove_size_chart' => 1])->assertSessionHasNoErrors();

        $product->refresh();
        $this->assertSame('men', $product->gender);
        $this->assertNull($product->size_chart_path);
        Storage::disk('public')->assertMissing($chart);
    }

    public function test_publishing_requires_a_category_and_an_image(): void
    {
        $this->actingAs($this->admin())->post('/admin/products', [
            'sku' => 'LTJ-R-1', 'name' => 'Bare', 'tier' => 'fast', 'base_price' => 10, 'publish' => 'publish',
        ])->assertSessionHasErrors(['category_id', 'thumbnail']);

        $this->assertDatabaseMissing('products', ['sku' => 'LTJ-R-1']);
    }

    public function test_color_images_are_saved_and_a_duplicate_gets_its_own_files(): void
    {
        Storage::fake('public');
        $red = $this->value('Color', 'Red', '#ff0000');
        $category = $this->category('Tees', 'Color');

        $this->actingAs($this->admin())->post('/admin/products', [
            'sku' => 'LTJ-C-1', 'name' => 'Color Tee', 'tier' => 'fast', 'base_price' => 10, 'category_id' => $category->id,
            'thumbnail' => UploadedFile::fake()->image('t.jpg'),
            'variants' => [['value_ids' => [$red->id], 'stock_qty' => 4]],
            'color_images' => [$red->id => UploadedFile::fake()->image('red.jpg')],
        ])->assertSessionHasNoErrors();

        $product = Product::where('sku', 'LTJ-C-1')->firstOrFail();
        Storage::disk('public')->assertExists($product->color_images[$red->id]);
        $this->get("/admin/products/{$product->id}/edit")->assertOk()->assertSee('color_images');

        $this->post("/admin/products/{$product->id}/copy")->assertSessionHas('success');
        $copy = Product::where('sku', 'LTJ-C-1-COPY')->firstOrFail();

        $this->assertSame('draft', $copy->status);
        $this->assertSame(0, $copy->stock_qty);
        $this->assertSame(1, $copy->variants()->count());
        $this->assertNotSame($product->color_images[$red->id], $copy->color_images[$red->id]);

        $this->delete("/admin/products/{$copy->id}")->assertSessionHas('success');
        Storage::disk('public')->assertExists($product->thumbnail_path);
        Storage::disk('public')->assertExists($product->color_images[$red->id]);
    }
}
