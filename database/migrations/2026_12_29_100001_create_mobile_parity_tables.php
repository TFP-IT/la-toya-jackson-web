<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('wishlists', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['user_id', 'product_id']);
        });

        Schema::create('product_reviews', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('product_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('rating');
            $table->string('title', 160)->nullable();
            $table->text('body');
            $table->boolean('is_verified_purchase')->default(false);
            $table->timestamps();

            $table->index(['product_id', 'rating']);
            $table->unique(['product_id', 'user_id']);
        });

        Schema::create('coupons', function (Blueprint $table): void {
            $table->id();
            $table->string('code', 40)->unique();
            $table->string('title', 140);
            $table->string('subtitle', 255)->nullable();
            $table->string('badge_text', 60)->nullable();
            $table->enum('discount_type', ['percent', 'flat', 'free_delivery'])->default('percent');
            $table->decimal('discount_value', 10, 2)->default(0.00);
            $table->decimal('min_order_amount', 10, 2)->nullable();
            $table->string('category_slug', 80)->nullable();
            $table->boolean('first_order_only')->default(false);
            $table->string('accent_tone', 32)->default('champagne');
            $table->unsignedInteger('max_uses')->nullable();
            $table->unsignedInteger('uses_count')->default(0);
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('expires_at')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('coupon_user', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('coupon_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->timestamp('clipped_at')->nullable();
            $table->timestamp('redeemed_at')->nullable();
            $table->timestamps();

            $table->unique(['coupon_id', 'user_id']);
        });

        Schema::create('user_addresses', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('label', 40)->default('HOME');
            $table->string('recipient_name', 120);
            $table->string('phone', 40)->nullable();
            $table->string('address_line_1', 255);
            $table->string('address_line_2', 255)->nullable();
            $table->string('city', 120);
            $table->string('postal_code', 32)->nullable();
            $table->string('country', 100);
            $table->boolean('is_default')->default(false)->index();
            $table->timestamps();
        });

        Schema::create('runway_looks', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('collection_id')->nullable()->constrained()->nullOnDelete();
            $table->foreignId('product_id')->nullable()->constrained()->nullOnDelete();
            $table->string('title', 160);
            $table->string('subtitle', 255)->nullable();
            $table->string('media_url', 512);
            $table->enum('media_type', ['image', 'video'])->default('image');
            $table->string('category_tag', 60)->nullable();
            $table->json('hotspots')->nullable();
            $table->unsignedSmallInteger('sort_order')->default(0)->index();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();
        });

        Schema::create('auth_otps', function (Blueprint $table): void {
            $table->id();
            $table->string('email', 255)->index();
            $table->string('code_hash');
            $table->timestamp('expires_at')->index();
            $table->unsignedTinyInteger('attempts')->default(0);
            $table->timestamps();
        });

        Schema::table('orders', function (Blueprint $table): void {
            $table->foreignId('coupon_id')->nullable()->after('humanity_contribution_id')->constrained()->nullOnDelete();
            $table->decimal('discount_amount', 12, 2)->default(0.00)->after('subtotal');
            $table->decimal('delivery_fee', 12, 2)->default(0.00)->after('discount_amount');
            $table->json('shipping_address_snapshot')->nullable()->after('preferred_delivery_date');
        });
    }

    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table): void {
            $table->dropConstrainedForeignId('coupon_id');
            $table->dropColumn(['discount_amount', 'delivery_fee', 'shipping_address_snapshot']);
        });

        Schema::dropIfExists('auth_otps');
        Schema::dropIfExists('runway_looks');
        Schema::dropIfExists('user_addresses');
        Schema::dropIfExists('coupon_user');
        Schema::dropIfExists('coupons');
        Schema::dropIfExists('product_reviews');
        Schema::dropIfExists('wishlists');
    }
};
