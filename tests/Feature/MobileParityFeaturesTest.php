<?php

namespace Tests\Feature;

use App\Models\AuthOtp;
use App\Models\User;
use App\Modules\Commerce\Models\CartItem;
use App\Modules\Commerce\Models\Category;
use App\Modules\Commerce\Models\Collection;
use App\Modules\Commerce\Models\Color;
use App\Modules\Commerce\Models\Coupon;
use App\Modules\Commerce\Models\Order;
use App\Modules\Commerce\Models\Product;
use App\Modules\Commerce\Models\ProductVariant;
use App\Modules\Commerce\Models\Size;
use App\Modules\Experience\Models\RunwayLook;
use App\Modules\IdentityCRM\Models\UserAddress;
use Database\Seeders\RbacSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class MobileParityFeaturesTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RbacSeeder::class);
    }

    public function test_home_shop_search_look_category_and_pdp_render_with_seo_and_reviews(): void
    {
        $collection = Collection::create([
            'name' => 'Every 45 Capsule',
            'slug' => 'every-45-capsule',
            'type' => 'every_45',
            'status' => 'active',
        ]);

        $accessories = Category::create([
            'name' => 'Accessories',
            'slug' => 'accessories',
            'status' => 'active',
        ]);

        $glasses = Category::create([
            'parent_id' => $accessories->id,
            'name' => 'Glasses',
            'slug' => 'accessories-glasses',
            'status' => 'active',
        ]);

        $product = Product::create([
            'collection_id' => $collection->id,
            'category_id' => $glasses->id,
            'sku' => 'LTJ-GLS-046',
            'name' => 'Rose Fashionable Ladies Glass',
            'slug' => 'rose-fashionable-ladies-glass',
            'tier' => 'fast',
            'base_price' => 46.00,
            'is_customizable' => true,
            'stock_qty' => 25,
            'status' => 'active',
        ]);

        $size = Size::create(['name' => 'One Size', 'sort_order' => 1, 'status' => 'active']);
        $color = Color::create(['name' => 'Rose Tint', 'hex_code' => '#E11D48', 'status' => 'active']);
        ProductVariant::create([
            'product_id' => $product->id,
            'size_id' => $size->id,
            'color_id' => $color->id,
            'sku' => 'LTJ-GLS-046-OS',
            'price_adjustment' => 2.00,
            'stock_qty' => 12,
        ]);

        Coupon::create([
            'code' => 'BAG20',
            'title' => '20% OFF Accessories',
            'subtitle' => 'Valid on eyewear and bags',
            'badge_text' => '20% OFF',
            'discount_type' => 'percent',
            'discount_value' => 20.00,
            'category_slug' => 'accessories',
            'is_active' => true,
        ]);

        RunwayLook::create([
            'collection_id' => $collection->id,
            'product_id' => $product->id,
            'title' => 'The open back',
            'subtitle' => 'Clean white tailoring with a cut-out back.',
            'media_url' => 'look://open-back',
            'media_type' => 'image',
            'sort_order' => 1,
            'is_active' => true,
        ]);

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Home', false)
                ->has('offerDeck')
                ->has('runwayLooks', 1)
                ->has('recommendedProducts')
            );

        $this->get('/shop?q=Rose&category=glasses')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Shop', false)
                ->has('products', 1)
                ->where('searchQuery', 'Rose')
                ->where('activeCategory', 'glasses')
            );

        $pdpHtml = $this->get("/products/{$product->slug}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('ProductDetail', false)
                ->where('product.sku', 'LTJ-GLS-046')
                ->has('product.variants', 1)
                ->has('availableCoupons', 1)
            )
            ->getContent();

        $this->assertStringContainsString('"@type":"Product"', $pdpHtml);

        $customer = User::factory()->create(['role' => 'customer', 'status' => 'active']);
        $customer->assignRole('customer');

        $this->actingAs($customer)
            ->post("/products/{$product->id}/reviews", [
                'rating' => 5,
                'title' => 'Runway favorite',
                'body' => 'Featherlight rose frame and crisp hinge detail.',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('product_reviews', [
            'product_id' => $product->id,
            'user_id' => $customer->id,
            'rating' => 5,
        ]);

        $sitemap = $this->get('/sitemap.xml')->assertOk()->getContent();
        $this->assertStringContainsString("/products/{$product->slug}", $sitemap);
    }

    public function test_wishlist_toggle_coupons_delivery_threshold_and_checkout_with_monogram_and_address(): void
    {
        $accessories = Category::create([
            'name' => 'Accessories',
            'slug' => 'accessories',
            'status' => 'active',
        ]);

        $product = Product::create([
            'category_id' => $accessories->id,
            'sku' => 'LTJ-BAG-046',
            'name' => 'Mini Satin Handbag',
            'slug' => 'mini-satin-handbag',
            'tier' => 'fast',
            'base_price' => 46.00,
            'is_customizable' => true,
            'stock_qty' => 15,
            'status' => 'active',
        ]);

        $coupon = Coupon::create([
            'code' => 'BAG20',
            'title' => '20% OFF Handbags',
            'discount_type' => 'percent',
            'discount_value' => 20.00,
            'category_slug' => 'accessories',
            'is_active' => true,
        ]);

        $customer = User::factory()->create([
            'role' => 'customer',
            'status' => 'active',
            'membership_tier' => 'citizen',
            'points_balance' => 100,
        ]);
        $customer->assignRole('customer');

        $this->actingAs($customer)
            ->post("/wishlist/{$product->id}/toggle")
            ->assertRedirect();

        $this->assertDatabaseHas('wishlists', [
            'user_id' => $customer->id,
            'product_id' => $product->id,
        ]);

        $this->actingAs($customer)
            ->post('/addresses', [
                'label' => 'home',
                'recipient_name' => $customer->name,
                'phone' => '+1-555-0101',
                'address_line_1' => '12 Sample Street',
                'city' => 'Sample City',
                'postal_code' => '1000',
                'country' => 'United States',
                'is_default' => true,
            ])
            ->assertRedirect();

        $address = UserAddress::where('user_id', $customer->id)->firstOrFail();

        $this->actingAs($customer)
            ->post('/cart', [
                'product_id' => $product->id,
                'quantity' => 1,
                'personalization_text' => 'LA TOYA',
            ])
            ->assertRedirect();

        // Subtotal $46 < $60 => $6 delivery fee applied before coupon
        $this->actingAs($customer)
            ->get('/cart')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Cart', false)
                ->where('pricing.subtotal', 46)
                ->where('pricing.delivery_fee', 6)
                ->where('pricing.estimated_total', 52)
            );

        // Apply 20% BAG20 coupon ($9.20 discount, still under $60 threshold so $6 delivery remains => $42.80)
        $this->actingAs($customer)
            ->post('/cart/coupon', ['code' => 'bag20'])
            ->assertRedirect();

        $this->actingAs($customer)
            ->post('/checkout', [
                'delivery_mode' => 'standard',
                'address_id' => $address->id,
            ])
            ->assertRedirect(route('dashboard'));

        $order = Order::where('user_id', $customer->id)->firstOrFail();
        $this->assertSame($coupon->id, $order->coupon_id);
        $this->assertEquals(9.20, (float) $order->discount_amount);
        $this->assertEquals(6.00, (float) $order->delivery_fee);
        $this->assertEquals(42.80, (float) $order->total_amount);
        $this->assertSame('HOME', $order->shipping_address_snapshot['label'] ?? null);
        $this->assertSame('LA TOYA', $order->items()->first()->customization_snapshot['monogram'] ?? null);
    }

    public function test_all_access_tier_and_high_subtotal_waive_delivery_fee(): void
    {
        $product = Product::create([
            'sku' => 'LTJ-TEE-040',
            'name' => 'Essential Knit Tee',
            'slug' => 'essential-knit-tee',
            'tier' => 'fast',
            'base_price' => 40.00,
            'stock_qty' => 20,
            'status' => 'active',
        ]);

        // 1,600 points unlocks All Access tier => free delivery regardless of subtotal
        $allAccessUser = User::factory()->create([
            'role' => 'customer',
            'status' => 'active',
            'points_balance' => 1600,
        ]);
        $allAccessUser->assignRole('customer');

        $this->actingAs($allAccessUser)
            ->post('/cart', ['product_id' => $product->id, 'quantity' => 1]);

        $this->actingAs($allAccessUser)
            ->get('/cart')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('pricing.delivery_fee', 0)
                ->where('pricing.estimated_total', 40)
            );
    }

    public function test_passwordless_email_otp_authenticates_creates_customer_and_merges_guest_cart(): void
    {
        Notification::fake();

        $product = Product::create([
            'sku' => 'LTJ-OTP-055',
            'name' => 'Noir Velvet Scarf',
            'slug' => 'noir-velvet-scarf',
            'tier' => 'fast',
            'base_price' => 55.00,
            'stock_qty' => 10,
            'status' => 'active',
        ]);

        // Guest adds item before signing in
        $this->post('/cart', [
            'product_id' => $product->id,
            'quantity' => 1,
        ])->assertRedirect();

        $this->assertSame(1, CartItem::count());
        $guestSessionId = (string) CartItem::firstOrFail()->session_id;
        $sessionCookieName = (string) config('session.cookie');

        $this->withCookie($sessionCookieName, $guestSessionId)
            ->post('/login/otp/send', [
                'email' => 'newbie@example.com',
            ])->assertRedirect();

        $otp = AuthOtp::where('email', 'newbie@example.com')->firstOrFail();
        $otp->update(['code_hash' => Hash::make('123456')]);

        // Reject wrong code first
        $this->withCookie($sessionCookieName, $guestSessionId)
            ->post('/login/otp/verify', [
                'email' => 'newbie@example.com',
                'code' => '999999',
            ])->assertSessionHasErrors('code');

        // Verify valid code logs in, auto-creates customer, and merges guest cart
        $this->withCookie($sessionCookieName, $guestSessionId)
            ->post('/login/otp/verify', [
                'email' => 'newbie@example.com',
                'code' => '123456',
            ])->assertRedirect(route('dashboard'));

        $this->assertAuthenticated();
        $user = User::where('email', 'newbie@example.com')->firstOrFail();
        $this->assertTrue($user->hasRole('customer'));
        $this->assertDatabaseHas('cart_items', [
            'user_id' => $user->id,
            'product_id' => $product->id,
            'session_id' => null,
        ]);
    }

    public function test_address_management_enforces_user_ownership(): void
    {
        $owner = User::factory()->create(['role' => 'customer', 'status' => 'active']);
        $other = User::factory()->create(['role' => 'customer', 'status' => 'active']);

        $address = UserAddress::create([
            'user_id' => $owner->id,
            'label' => 'HOME',
            'recipient_name' => $owner->name,
            'address_line_1' => '100 Owner Ave',
            'city' => 'Milan',
            'country' => 'Italy',
            'is_default' => true,
        ]);

        $this->actingAs($other)
            ->delete("/addresses/{$address->id}")
            ->assertForbidden();

        $this->actingAs($owner)
            ->delete("/addresses/{$address->id}")
            ->assertRedirect();

        $this->assertDatabaseMissing('user_addresses', ['id' => $address->id]);
    }
}
