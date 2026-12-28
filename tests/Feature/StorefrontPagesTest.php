<?php

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Commerce\Models\Collection;
use App\Modules\Commerce\Models\Product;
use App\Modules\Passport\Models\ProductPassport;
use Database\Seeders\RbacSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class StorefrontPagesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RbacSeeder::class);
    }

    public function test_public_and_authenticated_storefront_inertia_pages_render_and_currency_switches(): void
    {
        $collection = Collection::create([
            'name' => 'Every 45 Smoke',
            'slug' => 'every-45-smoke',
            'type' => 'every_45',
            'status' => 'active',
        ]);

        $product = Product::create([
            'collection_id' => $collection->id,
            'sku' => 'LTJ-SMK-001',
            'name' => 'Atelier Smoke Jacket',
            'slug' => 'atelier-smoke-jacket',
            'tier' => 'fast',
            'base_price' => 240.00,
            'is_customizable' => true,
            'is_exchangeable' => true,
            'stock_qty' => 20,
            'status' => 'active',
        ]);

        ProductPassport::create([
            'product_id' => $product->id,
            'qr_code' => 'LTJ-PASS-SMK-001',
            'rfid_uid' => 'RFID-SMK-001',
            'nfc_token' => 'NFC-SMK-001',
            'origin_country' => 'Italy',
            'is_authentic' => true,
        ]);

        $publicPages = [
            '/' => 'Home',
            '/shop' => 'Shop',
            '/studio' => 'Studio',
            '/creators' => 'Creators',
            '/auctions' => 'Auctions',
            '/exchange' => 'Exchange',
            '/community' => 'Community',
            '/humanity-wall' => 'HumanityWall',
            '/passport/LTJ-PASS-SMK-001' => 'Passport',
            '/cart' => 'Cart',
            '/login' => 'Auth/Login',
            '/register' => 'Auth/Register',
        ];

        foreach ($publicPages as $uri => $component) {
            $this->assertFileExists(resource_path("js/Pages/{$component}.jsx"));
            $this->get($uri)
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->component($component, false)
                    ->has('currency.available')
                );
        }

        $customer = User::factory()->create(['role' => 'customer', 'status' => 'active']);
        $customer->assignRole('customer');

        foreach (['/dashboard' => 'Dashboard', '/profile' => 'Profile'] as $uri => $component) {
            $this->assertFileExists(resource_path("js/Pages/{$component}.jsx"));
            $this->actingAs($customer)
                ->get($uri)
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page->component($component, false));
        }

        $this->actingAs($customer)->post('/cart', [
            'product_id' => $product->id,
            'quantity' => 1,
        ])->assertRedirect();

        $this->actingAs($customer)
            ->get('/checkout')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Checkout', false));

        // Currency switch persists in shared Inertia props
        $this->post('/currency', ['currency' => 'EUR'])->assertRedirect();
        $this->get('/shop')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->where('currency.code', 'EUR'));
    }
}
