<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('colors', function (Blueprint $table): void {
            $table->id();
            $table->string('name')->unique();
            $table->string('hex_code', 7);
            $table->string('status', 16)->default('active');
            $table->timestamps();
        });

        Schema::table('products', function (Blueprint $table): void {
            $table->string('unit', 30)->nullable()->after('description');
            $table->decimal('weight', 8, 2)->nullable()->after('unit');
            $table->unsignedSmallInteger('min_qty')->default(1)->after('weight');
            $table->string('barcode', 64)->nullable()->after('min_qty');
            $table->json('tags')->nullable()->after('barcode');

            $table->string('thumbnail_path')->nullable()->after('image_url');
            $table->json('gallery')->nullable()->after('thumbnail_path');
            $table->string('video_url')->nullable()->after('gallery');

            $table->decimal('discount', 12, 2)->default(0)->after('base_price');
            $table->string('discount_type', 10)->default('percent')->after('discount');
            $table->timestamp('discount_starts_at')->nullable()->after('discount_type');
            $table->timestamp('discount_ends_at')->nullable()->after('discount_starts_at');

            $table->unsignedInteger('low_stock_qty')->default(1)->after('stock_qty');
            $table->string('stock_visibility', 16)->default('quantity')->after('low_stock_qty');

            $table->boolean('is_featured')->default(false)->index()->after('status');
            $table->boolean('is_refundable')->default(true)->after('is_featured');
            $table->boolean('cash_on_delivery')->default(true)->after('is_refundable');
            $table->string('shipping_type', 16)->default('free')->after('cash_on_delivery');
            $table->decimal('flat_shipping_cost', 10, 2)->default(0)->after('shipping_type');
            $table->unsignedSmallInteger('est_shipping_days')->nullable()->after('flat_shipping_cost');
            $table->text('warranty_note')->nullable()->after('est_shipping_days');

            $table->string('meta_title')->nullable()->after('warranty_note');
            $table->string('meta_description', 320)->nullable()->after('meta_title');
        });

        Schema::create('product_variants', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->foreignId('size_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('color_id')->nullable()->constrained()->nullOnDelete();
            $table->string('sku', 80)->unique();
            $table->decimal('price_adjustment', 12, 2)->default(0);
            $table->unsignedInteger('stock_qty')->default(0);
            $table->timestamps();

            $table->unique(['product_id', 'size_id', 'color_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_variants');

        Schema::table('products', function (Blueprint $table): void {
            $table->dropColumn([
                'unit', 'weight', 'min_qty', 'barcode', 'tags', 'thumbnail_path', 'gallery', 'video_url',
                'discount', 'discount_type', 'discount_starts_at', 'discount_ends_at',
                'low_stock_qty', 'stock_visibility', 'is_featured', 'is_refundable', 'cash_on_delivery',
                'shipping_type', 'flat_shipping_cost', 'est_shipping_days', 'warranty_note',
                'meta_title', 'meta_description',
            ]);
        });

        Schema::dropIfExists('colors');
    }
};
