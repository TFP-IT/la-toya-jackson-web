<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            $table->boolean('is_exchangeable')->default(true)->index()->after('is_customizable');
            $table->unsignedTinyInteger('exchange_credit_pct')->default(70)->after('is_exchangeable');
        });

        Schema::table('exchange_listings', function (Blueprint $table): void {
            $table->string('listing_type', 30)->default('resale')->change();
            $table->string('status', 30)->default('active')->change();

            $table->foreignId('target_product_id')->nullable()->after('product_id')->constrained('products')->nullOnDelete();
            $table->foreignId('offered_product_id')->nullable()->after('target_product_id')->constrained('products')->nullOnDelete();
            $table->foreignId('counterparty_id')->nullable()->after('seller_id')->constrained('users')->nullOnDelete();
            $table->foreignId('order_id')->nullable()->after('offered_product_id')->constrained('orders')->nullOnDelete();
            $table->foreignId('order_item_id')->nullable()->after('order_id')->constrained('order_items')->nullOnDelete();
            $table->foreignId('settlement_order_id')->nullable()->after('order_item_id')->constrained('orders')->nullOnDelete();
            $table->decimal('price_difference', 12, 2)->default(0.00)->after('asking_price');
            $table->decimal('credit_amount', 12, 2)->default(0.00)->after('price_difference');
            $table->string('exchange_reason', 120)->nullable()->after('description');
            $table->string('admin_notes', 255)->nullable()->after('exchange_reason');
            $table->timestamp('settled_at')->nullable()->after('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('exchange_listings', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('settlement_order_id');
            $table->dropConstrainedForeignId('order_item_id');
            $table->dropConstrainedForeignId('order_id');
            $table->dropConstrainedForeignId('counterparty_id');
            $table->dropConstrainedForeignId('offered_product_id');
            $table->dropConstrainedForeignId('target_product_id');
            $table->dropColumn([
                'price_difference',
                'credit_amount',
                'exchange_reason',
                'admin_notes',
                'settled_at',
            ]);
        });

        Schema::table('products', function (Blueprint $table): void {
            $table->dropIndex(['is_exchangeable']);
            $table->dropColumn(['is_exchangeable', 'exchange_credit_pct']);
        });
    }
};
