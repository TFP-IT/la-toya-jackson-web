<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Commerce\Models\Brand;
use App\Modules\Commerce\Models\Category;
use App\Modules\Commerce\Models\Color;
use App\Modules\Commerce\Models\Product;
use App\Modules\Commerce\Models\Size;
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

    public function test_create_page_lists_dynamic_catalog_data(): void
    {
        Brand::create(['name' => 'Atelier', 'slug' => 'atelier', 'status' => 'active']);
        Brand::create(['name' => 'HiddenBrand', 'slug' => 'hidden', 'status' => 'inactive']);
        Size::create(['name' => 'XL', 'sort_order' => 1, 'status' => 'active']);
        Color::create(['name' => 'Midnight', 'hex_code' => '#111111', 'status' => 'active']);

        $this->actingAs($this->admin())->get('/admin/products/create')
            ->assertOk()
            ->assertSee('Atelier')->assertDontSee('HiddenBrand')
            ->assertSee('XL')->assertSee('Midnight');
    }

    public function test_product_is_created_with_variants_media_discount_and_tags(): void
    {
        Storage::fake('public');
        $admin = $this->admin();
        $category = Category::create(['name' => 'Shirts', 'slug' => 'shirts', 'status' => 'active']);
        $brand = Brand::create(['name' => 'Atelier', 'slug' => 'atelier', 'status' => 'active']);
        $m = Size::create(['name' => 'M', 'status' => 'active']);
        $l = Size::create(['name' => 'L', 'status' => 'active']);
        $black = Color::create(['name' => 'Black', 'hex_code' => '#000000', 'status' => 'active']);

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
                ['size_id' => $m->id, 'color_id' => $black->id, 'sku' => '', 'price_adjustment' => 0, 'stock_qty' => 5],
                ['size_id' => $l->id, 'color_id' => $black->id, 'sku' => 'LTJ-T-1-LB', 'price_adjustment' => 10, 'stock_qty' => 7],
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
        $m = Size::create(['name' => 'M', 'status' => 'active']);

        $this->actingAs($admin)->post('/admin/products', [
            'sku' => 'LTJ-X-1', 'name' => 'X', 'tier' => 'fast', 'base_price' => 10, 'discount' => 150, 'discount_type' => 'percent', 'stock_qty' => 1,
        ])->assertSessionHasErrors('discount');

        $this->actingAs($admin)->post('/admin/products', [
            'sku' => 'LTJ-X-2', 'name' => 'X', 'tier' => 'fast', 'base_price' => 10, 'publish' => 'unpublish',
            'variants' => [
                ['size_id' => $m->id, 'stock_qty' => 1],
                ['size_id' => $m->id, 'stock_qty' => 2],
            ],
        ])->assertSessionHasErrors('variants.1.size_id');

        $this->assertDatabaseMissing('products', ['sku' => 'LTJ-X-2']);
    }

    public function test_colors_page_and_permissions(): void
    {
        $this->actingAs($this->admin())->post('/admin/colors', ['name' => 'Red', 'hex_code' => '#ff0000', 'status' => 'active'])
            ->assertRedirect('/admin/colors');
        $this->assertDatabaseHas('colors', ['name' => 'Red']);
        $this->get('/admin/colors')->assertOk()->assertSee('Red');
    }

    public function test_size_and_color_can_be_edited(): void
    {
        $admin = $this->admin();
        $size = Size::create(['name' => 'M', 'status' => 'active']);
        $other = Size::create(['name' => 'L', 'status' => 'active']);
        $color = Color::create(['name' => 'Red', 'hex_code' => '#ff0000', 'status' => 'active']);

        $this->actingAs($admin)->put("/admin/sizes/{$size->id}", ['name' => 'XL', 'sort_order' => 5, 'status' => 'inactive'])
            ->assertRedirect('/admin/sizes');
        $this->assertDatabaseHas('sizes', ['id' => $size->id, 'name' => 'XL', 'sort_order' => 5, 'status' => 'inactive']);

        $this->put("/admin/sizes/{$size->id}", ['name' => 'L', 'status' => 'active'])->assertSessionHasErrors('name');
        $this->put("/admin/sizes/{$other->id}", ['name' => 'L', 'status' => 'active'])->assertSessionDoesntHaveErrors();

        $this->put("/admin/colors/{$color->id}", ['name' => 'Crimson', 'hex_code' => '#dc143c', 'status' => 'active'])
            ->assertRedirect('/admin/colors');
        $this->assertDatabaseHas('colors', ['id' => $color->id, 'name' => 'Crimson', 'hex_code' => '#dc143c']);
        $this->put("/admin/colors/{$color->id}", ['name' => 'Crimson', 'hex_code' => 'red', 'status' => 'active'])->assertSessionHasErrors('hex_code');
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
        $m = Size::create(['name' => 'M', 'status' => 'active']);
        $l = Size::create(['name' => 'L', 'status' => 'active']);
        Storage::disk('public')->put('products/shared.jpg', 'x');
        Storage::disk('public')->put('products/side.jpg', 'x');
        $product = Product::create(['sku' => 'LTJ-E-1', 'name' => 'Old Name', 'slug' => 'old-name', 'tier' => 'fast', 'base_price' => 100, 'min_bargain_price' => 80, 'stock_qty' => 5, 'status' => 'draft', 'thumbnail_path' => 'products/shared.jpg', 'gallery' => ['products/shared.jpg', 'products/side.jpg']]);
        $kept = $product->variants()->create(['size_id' => $m->id, 'sku' => 'LTJ-E-1-M', 'stock_qty' => 5]);

        $this->actingAs($admin)->get("/admin/products/{$product->id}/edit")->assertOk()->assertSee('Old Name')->assertSee('LTJ-E-1-M');

        $this->put("/admin/products/{$product->id}", [
            'sku' => 'LTJ-E-1', 'name' => 'New Name', 'tier' => 'fast', 'base_price' => 100,
            'remove_gallery' => ['products/shared.jpg', 'products/side.jpg'],
            'variants' => [
                ['size_id' => $m->id, 'sku' => 'LTJ-E-1-M', 'stock_qty' => 2],
                ['size_id' => $l->id, 'sku' => '', 'stock_qty' => 3],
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
        $category = Category::create(['name' => 'Tees', 'slug' => 'tees', 'status' => 'active']);
        $red = Color::create(['name' => 'Red', 'hex_code' => '#ff0000', 'status' => 'active']);

        $this->actingAs($this->admin())->post('/admin/products', [
            'sku' => 'LTJ-C-1', 'name' => 'Color Tee', 'tier' => 'fast', 'base_price' => 10, 'category_id' => $category->id,
            'thumbnail' => UploadedFile::fake()->image('t.jpg'),
            'variants' => [['color_id' => $red->id, 'stock_qty' => 4]],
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
