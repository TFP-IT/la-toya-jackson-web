<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\User;
use App\Modules\Commerce\Models\Collection;
use App\Modules\Commerce\Models\Order;
use App\Modules\Commerce\Models\OrderItem;
use App\Modules\Commerce\Models\Product;
use App\Modules\Exchange\Models\ExchangeListing;
use Database\Seeders\RbacSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ProductExchangeTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RbacSeeder::class);
    }

    private function createProduct(array $overrides = []): Product
    {
        $collection = Collection::create([
            'name' => 'Exchange Test Collection',
            'slug' => 'exchange-test-'.uniqid(),
            'type' => 'every_45',
            'status' => 'active',
        ]);

        return Product::create([
            'collection_id' => $collection->id,
            'sku' => 'LTJ-EXC-'.uniqid(),
            'name' => 'Exchange Test Garment',
            'slug' => 'exchange-test-garment-'.uniqid(),
            'tier' => 'fast',
            'base_price' => 240.00,
            'is_exchangeable' => true,
            'exchange_credit_pct' => 70,
            'stock_qty' => 15,
            'status' => 'active',
            ...$overrides,
        ]);
    }

    private function createUserWithRole(string $role): User
    {
        $user = User::factory()->create([
            'role' => $role,
            'status' => 'active',
        ]);
        $user->assignRole($role);

        return $user;
    }

    public function test_merchandiser_can_configure_product_exchange_settings_and_unauthorized_roles_are_blocked(): void
    {
        $merchandiser = $this->createUserWithRole('merchandiser');
        $support = $this->createUserWithRole('support');
        $collection = Collection::create([
            'name' => 'Drop 01',
            'slug' => 'drop-01',
            'type' => 'every_45',
            'status' => 'active',
        ]);

        $this->actingAs($merchandiser)->post('/admin/products', [
            'collection_id' => $collection->id,
            'sku' => 'LTJ-SKU-EX-1',
            'name' => 'Tailored Silk Blazer',
            'tier' => 'prestige',
            'base_price' => 500.00,
            'stock_qty' => 10,
            'is_exchangeable' => '1',
            'exchange_credit_pct' => 80,
            'publish' => 'unpublish',
        ])->assertRedirect('/admin/products');

        $product = Product::where('sku', 'LTJ-SKU-EX-1')->firstOrFail();
        $this->assertTrue($product->is_exchangeable);
        $this->assertSame(80, $product->exchange_credit_pct);

        $this->actingAs($support)->patch("/admin/products/{$product->id}/exchange", [
            'is_exchangeable' => false,
            'exchange_credit_pct' => 60,
        ])->assertStatus(403);

        $this->actingAs($merchandiser)->patch("/admin/products/{$product->id}/exchange", [
            'is_exchangeable' => false,
            'exchange_credit_pct' => 60,
        ])->assertRedirect('/admin/products');

        $product->refresh();
        $this->assertFalse($product->is_exchangeable);
        $this->assertSame(60, $product->exchange_credit_pct);
        $this->assertTrue(AuditLog::where('action', 'product.exchange_updated')->where('auditable_id', $product->id)->exists());
    }

    public function test_non_exchangeable_product_cannot_be_listed_or_exchanged(): void
    {
        $customer = $this->createUserWithRole('customer');
        $lockedProduct = $this->createProduct(['is_exchangeable' => false]);
        $openProduct = $this->createProduct(['is_exchangeable' => true]);

        $this->actingAs($customer)->post('/exchange', [
            'product_id' => $lockedProduct->id,
            'listing_type' => 'trade_in',
            'condition_grade' => 'mint',
        ])->assertStatus(422);

        $order = Order::create([
            'order_number' => 'LTJ-ORD-LOCKED-1',
            'user_id' => $customer->id,
            'order_type' => 'standard',
            'subtotal' => 240.00,
            'points_redeemed' => 0,
            'total_amount' => 240.00,
            'payment_status' => 'paid',
            'fulfillment_status' => 'delivered',
        ]);

        $item = OrderItem::create([
            'order_id' => $order->id,
            'product_id' => $lockedProduct->id,
            'sku' => $lockedProduct->sku,
            'product_name' => $lockedProduct->name,
            'tier' => 'fast',
            'quantity' => 1,
            'unit_price' => 240.00,
            'line_total' => 240.00,
        ]);

        $this->actingAs($customer)->post("/orders/{$order->id}/items/{$item->id}/exchange", [
            'target_product_id' => $openProduct->id,
            'condition_grade' => 'mint',
            'exchange_reason' => 'size_or_fit',
        ])->assertStatus(422);
    }

    public function test_shop_and_exchange_pages_expose_exchange_metadata_and_filters(): void
    {
        $customer = $this->createUserWithRole('customer');
        $productA = $this->createProduct(['name' => 'Alpha Trench', 'base_price' => 300.00, 'exchange_credit_pct' => 70]);
        $productB = $this->createProduct(['name' => 'Beta Jacket', 'base_price' => 200.00]);

        ExchangeListing::create([
            'seller_id' => $customer->id,
            'product_id' => $productA->id,
            'listing_type' => 'resale',
            'asking_price' => 220.00,
            'condition_grade' => 'mint',
            'status' => ExchangeListing::STATUS_ACTIVE,
        ]);

        ExchangeListing::create([
            'seller_id' => $customer->id,
            'product_id' => $productA->id,
            'listing_type' => 'swap',
            'condition_grade' => 'excellent',
            'status' => ExchangeListing::STATUS_ACTIVE,
        ]);

        ExchangeListing::create([
            'seller_id' => $customer->id,
            'product_id' => $productB->id,
            'target_product_id' => $productA->id,
            'listing_type' => 'order_exchange',
            'condition_grade' => 'mint',
            'status' => ExchangeListing::STATUS_PENDING_REVIEW,
        ]);

        $this->get('/shop')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Shop', false)
                ->where('products.0.name', 'Alpha Trench')
                ->where('products.0.is_exchangeable', true)
                ->where('products.0.active_exchange_count', 2)
                ->where('products.0.estimated_trade_in_credit', 210)
            );

        $this->get("/exchange?product_id={$productA->id}&type=swap")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Exchange', false)
                ->has('listings', 1)
                ->where('listings.0.listing_type', 'swap')
                ->where('filters.product_id', $productA->id)
                ->where('filters.type', 'swap')
            );

        // Public feed must never expose order_exchange rows directly
        $this->get('/exchange')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Exchange', false)
                ->has('listings', 2)
            );
    }

    public function test_peer_to_peer_swap_proposal_seller_decision_and_admin_completion(): void
    {
        $seller = $this->createUserWithRole('customer');
        $buyer = $this->createUserWithRole('customer');
        $merchandiser = $this->createUserWithRole('merchandiser');

        $trench = $this->createProduct(['name' => 'Trench', 'base_price' => 310.00]);
        $bomber = $this->createProduct(['name' => 'Bomber', 'base_price' => 240.00]);

        $this->actingAs($seller)->post('/exchange', [
            'product_id' => $trench->id,
            'listing_type' => 'swap',
            'target_product_id' => $bomber->id,
            'condition_grade' => 'mint',
            'description' => 'Looking to swap for Bomber.',
        ])->assertRedirect();

        $listing = ExchangeListing::firstOrFail();
        $this->assertSame(ExchangeListing::STATUS_ACTIVE, $listing->status);

        // Must offer the product requested by seller when target_product_id is set
        $wrongProduct = $this->createProduct(['name' => 'Trouser', 'base_price' => 190.00]);
        $this->actingAs($buyer)->post("/exchange/{$listing->id}/propose-swap", [
            'offered_product_id' => $wrongProduct->id,
            'condition_grade' => 'mint',
        ])->assertSessionHasErrors('offered_product_id');

        // Propose matching product
        $this->actingAs($buyer)->post("/exchange/{$listing->id}/propose-swap", [
            'offered_product_id' => $bomber->id,
            'condition_grade' => 'excellent',
        ])->assertRedirect();

        $listing->refresh();
        $this->assertSame(ExchangeListing::STATUS_PENDING_REVIEW, $listing->status);
        $this->assertSame($buyer->id, $listing->counterparty_id);
        $this->assertEquals(70.00, (float) $listing->price_difference);

        // Non-seller cannot respond
        $this->actingAs($buyer)->patch("/exchange/{$listing->id}/respond-swap", [
            'decision' => 'accept',
        ])->assertStatus(403);

        // Seller rejects -> resets back to active
        $this->actingAs($seller)->patch("/exchange/{$listing->id}/respond-swap", [
            'decision' => 'reject',
        ])->assertRedirect();

        $listing->refresh();
        $this->assertSame(ExchangeListing::STATUS_ACTIVE, $listing->status);
        $this->assertNull($listing->counterparty_id);
        $this->assertNull($listing->offered_product_id);

        // Re-propose and accept
        $this->actingAs($buyer)->post("/exchange/{$listing->id}/propose-swap", [
            'offered_product_id' => $bomber->id,
            'condition_grade' => 'mint',
        ])->assertRedirect();

        $this->actingAs($seller)->patch("/exchange/{$listing->id}/respond-swap", [
            'decision' => 'accept',
        ])->assertRedirect();

        $listing->refresh();
        $this->assertSame(ExchangeListing::STATUS_IN_ESCROW, $listing->status);
        $this->assertNotNull($listing->settlement_order_id);
        $this->assertSame('escrow_hold', $listing->settlementOrder->fulfillment_status);
        $this->assertEquals(70.00, (float) $listing->settlementOrder->total_amount);

        // Admin completes swap escrow
        $this->actingAs($merchandiser)->patch("/admin/exchanges/{$listing->id}", [
            'action' => 'complete',
            'admin_notes' => 'Both garments verified.',
        ])->assertRedirect('/admin/exchanges');

        $listing->refresh();
        $this->assertSame(ExchangeListing::STATUS_COMPLETED, $listing->status);
        $this->assertNotNull($listing->settled_at);
        $this->assertSame('completed', $listing->settlementOrder->fulfillment_status);
    }

    public function test_trade_in_valuation_and_admin_completion_credits_ltj_365_balance(): void
    {
        $customer = $this->createUserWithRole('customer');
        $merchandiser = $this->createUserWithRole('merchandiser');

        $product = $this->createProduct(['base_price' => 240.00, 'exchange_credit_pct' => 80]);

        // 240 * 80% * 0.85 (excellent) = 163.20
        $this->actingAs($customer)->post('/exchange', [
            'product_id' => $product->id,
            'listing_type' => 'trade_in',
            'condition_grade' => 'excellent',
        ])->assertRedirect();

        $listing = ExchangeListing::firstOrFail();
        $this->assertSame(ExchangeListing::STATUS_PENDING_REVIEW, $listing->status);
        $this->assertEquals(163.20, (float) $listing->credit_amount);

        $this->actingAs($merchandiser)->patch("/admin/exchanges/{$listing->id}", [
            'action' => 'approve',
            'admin_notes' => 'Approved pending receipt.',
        ])->assertRedirect('/admin/exchanges');

        $this->assertSame(ExchangeListing::STATUS_APPROVED, $listing->fresh()->status);

        $this->actingAs($merchandiser)->patch("/admin/exchanges/{$listing->id}", [
            'action' => 'complete',
            'admin_notes' => 'Verified and credited.',
        ])->assertRedirect('/admin/exchanges');

        $customer->refresh();
        $this->assertEquals(163.20, (float) $customer->anniversary_credit_balance);
        $this->assertDatabaseHas('wallet_transactions', [
            'user_id' => $customer->id,
            'wallet_type' => 'ltj_365_credit',
            'type' => 'credit',
            'amount' => 163.20,
            'reference_type' => ExchangeListing::class,
            'reference_id' => $listing->id,
        ]);

        // Cannot double-complete and double-credit
        $this->actingAs($merchandiser)->patch("/admin/exchanges/{$listing->id}", [
            'action' => 'complete',
        ])->assertStatus(422);
    }

    public function test_post_purchase_order_item_exchange_creates_replacement_order_and_downgrade_credit(): void
    {
        $customer = $this->createUserWithRole('customer');
        $support = $this->createUserWithRole('support');

        $trench = $this->createProduct(['name' => 'Original Trench', 'base_price' => 300.00, 'stock_qty' => 10]);
        $trouser = $this->createProduct(['name' => 'Replacement Trouser', 'base_price' => 220.00, 'stock_qty' => 5]);

        // Checkout flow creates Order + OrderItem
        $this->actingAs($customer)->post('/cart', [
            'product_id' => $trench->id,
            'quantity' => 1,
        ])->assertRedirect();

        $this->actingAs($customer)->post('/checkout', [
            'delivery_mode' => 'standard',
        ])->assertRedirect('/dashboard');

        $order = Order::where('user_id', $customer->id)->with('items')->firstOrFail();
        $orderItem = $order->items->firstOrFail();

        // Dashboard shows item eligible for exchange
        $this->actingAs($customer)->get('/dashboard')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Dashboard', false)
                ->where('orders.0.items.0.can_exchange', true)
            );

        // Request exchange ($300 -> $220 => -$80 price difference => $80 credit)
        $this->actingAs($customer)->post("/orders/{$order->id}/items/{$orderItem->id}/exchange", [
            'target_product_id' => $trouser->id,
            'condition_grade' => 'mint',
            'exchange_reason' => 'size_or_fit',
            'description' => 'Prefer trousers instead.',
        ])->assertRedirect();

        $listing = ExchangeListing::where('order_item_id', $orderItem->id)->firstOrFail();
        $this->assertSame('order_exchange', $listing->listing_type);
        $this->assertEquals(-80.00, (float) $listing->price_difference);
        $this->assertEquals(80.00, (float) $listing->credit_amount);

        // Duplicate request blocked
        $this->actingAs($customer)->post("/orders/{$order->id}/items/{$orderItem->id}/exchange", [
            'target_product_id' => $trouser->id,
            'condition_grade' => 'mint',
            'exchange_reason' => 'size_or_fit',
        ])->assertStatus(422);

        // Support completes exchange
        $this->actingAs($support)->patch("/admin/exchanges/{$listing->id}", [
            'action' => 'complete',
            'admin_notes' => 'Dispatched replacement trousers.',
        ])->assertRedirect('/admin/exchanges');

        $listing->refresh();
        $trouser->refresh();
        $customer->refresh();

        $this->assertSame(ExchangeListing::STATUS_COMPLETED, $listing->status);
        $this->assertSame(4, $trouser->stock_qty);
        $this->assertNotNull($listing->settlement_order_id);
        $this->assertSame('exchange', $listing->settlementOrder->order_type);
        $this->assertEquals(80.00, (float) $customer->anniversary_credit_balance);
        $this->assertDatabaseHas('order_items', [
            'order_id' => $listing->settlement_order_id,
            'product_id' => $trouser->id,
        ]);
    }

    public function test_resale_escrow_completion_and_admin_exchange_rbac_guards(): void
    {
        $seller = $this->createUserWithRole('customer');
        $buyer = $this->createUserWithRole('customer');
        $finance = $this->createUserWithRole('finance');
        $merchandiser = $this->createUserWithRole('merchandiser');

        $product = $this->createProduct(['base_price' => 240.00]);

        $this->actingAs($seller)->post('/exchange', [
            'product_id' => $product->id,
            'listing_type' => 'resale',
            'asking_price' => 185.00,
            'condition_grade' => 'mint',
        ])->assertRedirect();

        $listing = ExchangeListing::firstOrFail();

        $this->actingAs($buyer)->post("/exchange/{$listing->id}/purchase")->assertRedirect();

        $listing->refresh();
        $this->assertSame(ExchangeListing::STATUS_IN_ESCROW, $listing->status);
        $this->assertSame($buyer->id, $listing->counterparty_id);
        $this->assertSame('escrow_hold', $listing->settlementOrder->fulfillment_status);

        // Finance can view queue but cannot mutate
        $this->actingAs($finance)->get('/admin/exchanges')->assertOk();
        $this->actingAs($finance)->patch("/admin/exchanges/{$listing->id}", [
            'action' => 'complete',
        ])->assertStatus(403);

        // Buyer/customer cannot view admin queue
        $this->actingAs($buyer)->get('/admin/exchanges')->assertStatus(403);

        // Merchandiser releases escrow
        $this->actingAs($merchandiser)->patch("/admin/exchanges/{$listing->id}", [
            'action' => 'complete',
        ])->assertRedirect('/admin/exchanges');

        $listing->refresh();
        $this->assertSame(ExchangeListing::STATUS_COMPLETED, $listing->status);
        $this->assertSame('completed', $listing->settlementOrder->fulfillment_status);
        $this->assertTrue(AuditLog::where('action', 'exchange.completed')->where('auditable_id', $listing->id)->exists());
    }
}
